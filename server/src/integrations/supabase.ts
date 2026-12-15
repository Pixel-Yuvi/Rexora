import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env, isPersistentStoreRequired, isSupabaseConfigured } from '../config/env.js';
import { BadRequestError, NotFoundError, ServiceUnavailableError } from '../utils/problemDetails.js';
import { logger } from '../utils/logger.js';

let supabaseAdmin: SupabaseClient | null = null;
let supabaseAnon: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdmin) {
    const hasServiceKey =
      Boolean(env.SUPABASE_SERVICE_ROLE_KEY) &&
      env.SUPABASE_SERVICE_ROLE_KEY !== 'mock-service-role-key-development';
    if (!hasServiceKey && isPersistentStoreRequired()) {
      throw new ServiceUnavailableError(
        'SUPABASE_SERVICE_ROLE_KEY is required for privileged server database operations.',
      );
    }
    const key = hasServiceKey ? env.SUPABASE_SERVICE_ROLE_KEY : env.SUPABASE_ANON_KEY;
    supabaseAdmin = createClient(env.SUPABASE_URL, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAdmin;
}

export function getSupabaseAnon(): SupabaseClient {
  if (!supabaseAnon) {
    supabaseAnon = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAnon;
}

export function getSupabaseForUser(accessToken: string): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export const ALLOWED_MIME_TYPES: Record<string, 'image' | 'video' | 'audio' | 'document'> = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'video/mp4': 'video',
  'video/quicktime': 'video',
  'video/webm': 'video',
  'audio/wav': 'audio',
  'audio/x-wav': 'audio',
  'audio/webm': 'audio',
  'audio/mpeg': 'audio',
  'audio/mp4': 'audio',
  'audio/ogg': 'audio',
  'application/pdf': 'document',
};

export const MAX_FILE_SIZES: Record<'image' | 'video' | 'audio' | 'document', number> = {
  image: 50 * 1024 * 1024, // 50MB
  video: 500 * 1024 * 1024, // 500MB
  audio: 100 * 1024 * 1024, // 100MB
  document: 20 * 1024 * 1024, // 20MB
};

export interface PresignedUploadResponse {
  uploadUrl: string;
  storagePath: string;
  bucket: string;
  expiresInSeconds: number;
}

export class SupabaseStorageService {
  private bucketName = 'rexora-media';

  protected getAdminClient(): SupabaseClient {
    return getSupabaseAdmin();
  }

  validateFileParams(
    mimeType: string,
    fileSizeBytes: number,
  ): 'image' | 'video' | 'audio' | 'document' {
    const cleanMime = mimeType.split(';')[0]!.trim().toLowerCase();
    const mediaType = ALLOWED_MIME_TYPES[cleanMime];
    if (!mediaType) {
      throw new BadRequestError(
        `Unsupported media type: '${mimeType}'. Allowed formats: JPEG, PNG, WebP, MP4, QuickTime, WebM, WAV, WebM Audio, MP3, M4A, OGG, PDF.`,
      );
    }

    const maxSize = MAX_FILE_SIZES[mediaType];
    if (fileSizeBytes > maxSize) {
      const maxMb = maxSize / (1024 * 1024);
      throw new BadRequestError(
        `File size exceeds limit for ${mediaType}s. Maximum allowed is ${maxMb}MB.`,
      );
    }

    return mediaType;
  }

  async createPresignedUploadUrl(params: {
    workspaceId: string;
    folderId?: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
  }): Promise<PresignedUploadResponse> {
    this.validateFileParams(params.mimeType, params.fileSizeBytes);

    const rawExt =
      (params.fileName.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
    const assetId = crypto.randomUUID();
    const safeFolder = params.folderId ? params.folderId.replace(/[^a-zA-Z0-9_-]/g, '') : 'root';
    const storagePath = `workspaces/${params.workspaceId}/${safeFolder || 'root'}/${assetId}.${rawExt}`;

    if (isSupabaseConfigured()) {
      try {
        const client = this.getAdminClient();
        const { data, error } = await client.storage
          .from(this.bucketName)
          .createSignedUploadUrl(storagePath);

        if (error || !data) {
          logger.error('Failed to create Supabase signed upload URL', { error });
          throw new ServiceUnavailableError(error?.message || 'Failed to create signed upload URL');
        }

        return {
          uploadUrl: data.signedUrl,
          storagePath: data.path,
          bucket: this.bucketName,
          expiresInSeconds: 300,
        };
      } catch (err) {
        if (isPersistentStoreRequired()) {
          throw err;
        }
        logger.warn('Falling back to local presigned URL generation', { err });
      }
    } else if (isPersistentStoreRequired()) {
      throw new ServiceUnavailableError(
        'STORAGE_UNCONFIGURED: Supabase storage credentials are required outside sandbox/test mode.',
      );
    }

    // Mock / Local Test Presigned URL
    return {
      uploadUrl: `${env.SUPABASE_URL}/storage/v1/upload/sign/${this.bucketName}/${storagePath}?token=mock-upload-token`,
      storagePath,
      bucket: this.bucketName,
      expiresInSeconds: 300,
    };
  }

  async verifyUploadedObject(
    storagePath: string,
  ): Promise<{ fileSizeBytes: number; mimeType: string } | null> {
    if (!isSupabaseConfigured()) {
      if (isPersistentStoreRequired()) {
        throw new ServiceUnavailableError(
          'STORAGE_UNCONFIGURED: Supabase storage credentials are required.',
        );
      }
      return null;
    }

    const client = this.getAdminClient();
    const { data, error } = await client.storage.from(this.bucketName).info(storagePath);

    const record = data as unknown as
      | (typeof data & { content_type?: string; is_delete_marker?: boolean })
      | null;
    if (error || !record || record.isDeleteMarker || record.is_delete_marker) {
      logger.warn('Media confirmUpload rejected: object missing in storage', {
        storagePath,
        error: error?.message,
      });
      throw new NotFoundError('Uploaded media object was not found in storage.');
    }

    const meta = (record.metadata as Record<string, unknown> | undefined) ?? {};
    const size =
      typeof record.size === 'number'
        ? record.size
        : typeof meta.size === 'number'
          ? meta.size
          : Number(meta.size ?? 0);
    const rawMime =
      record.contentType ||
      record.content_type ||
      (typeof meta.mimetype === 'string' ? meta.mimetype : '');
    const cleanMime = rawMime.split(';')[0]!.trim().toLowerCase();

    if (!Number.isFinite(size) || size <= 0) {
      throw new BadRequestError('Uploaded media object is empty or missing size metadata.');
    }
    if (!cleanMime) {
      throw new BadRequestError('Uploaded media object is missing a valid content type.');
    }

    return {
      fileSizeBytes: size,
      mimeType: cleanMime,
    };
  }

  async deleteObject(storagePath: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      if (isPersistentStoreRequired()) {
        throw new ServiceUnavailableError(
          'STORAGE_UNCONFIGURED: Supabase storage credentials are required.',
        );
      }
      return;
    }
    const client = this.getAdminClient();
    const { error } = await client.storage.from(this.bucketName).remove([storagePath]);
    if (error && !/not found/i.test(error.message || '')) {
      logger.warn('Failed to remove media object from Supabase Storage', {
        storagePath,
        error: error.message,
      });
    }
  }

  async createSignedReadUrls(
    storagePaths: string[],
    expiresInSeconds = 3600,
  ): Promise<Record<string, string>> {
    if (!isSupabaseConfigured() || storagePaths.length === 0) {
      return {};
    }
    try {
      const client = this.getAdminClient();
      const { data, error } = await client.storage
        .from(this.bucketName)
        .createSignedUrls(storagePaths, expiresInSeconds);

      if (error || !data) {
        logger.warn('Failed to generate signed media read URLs', { error: error?.message });
        return {};
      }

      const signedMap: Record<string, string> = {};
      for (const entry of data) {
        if (entry.path && entry.signedUrl) {
          signedMap[entry.path] = entry.signedUrl;
        }
      }
      return signedMap;
    } catch (err) {
      logger.warn('Error creating signed media read URLs', { err });
      return {};
    }
  }

  getPublicUrl(storagePath: string): string {
    return `${env.SUPABASE_URL}/storage/v1/object/public/${this.bucketName}/${storagePath}`;
  }
}

export const supabaseStorage = new SupabaseStorageService();
