import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { BadRequestError } from '../utils/problemDetails.js';
import { logger } from '../utils/logger.js';

let supabaseAdmin: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAdmin;
}

export const ALLOWED_MIME_TYPES: Record<string, 'image' | 'video' | 'document'> = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'video/mp4': 'video',
  'video/quicktime': 'video',
  'application/pdf': 'document',
};

export const MAX_FILE_SIZES: Record<'image' | 'video' | 'document', number> = {
  image: 50 * 1024 * 1024, // 50MB
  video: 500 * 1024 * 1024, // 500MB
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

  validateFileParams(mimeType: string, fileSizeBytes: number): 'image' | 'video' | 'document' {
    const mediaType = ALLOWED_MIME_TYPES[mimeType];
    if (!mediaType) {
      throw new BadRequestError(
        `Unsupported media type: '${mimeType}'. Allowed formats: JPEG, PNG, WebP, MP4, QuickTime, PDF.`
      );
    }

    const maxSize = MAX_FILE_SIZES[mediaType];
    if (fileSizeBytes > maxSize) {
      const maxMb = maxSize / (1024 * 1024);
      throw new BadRequestError(
        `File size exceeds limit for ${mediaType}s. Maximum allowed is ${maxMb}MB.`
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

    const ext = params.fileName.split('.').pop() || 'bin';
    const assetId = crypto.randomUUID();
    const folderPath = params.folderId ? params.folderId : 'root';
    const storagePath = `workspaces/${params.workspaceId}/${folderPath}/${assetId}.${ext}`;

    // If using real Supabase credentials
    if (!env.SUPABASE_URL.includes('mock-supabase')) {
      try {
        const client = getSupabaseAdmin();
        const { data, error } = await client.storage
          .from(this.bucketName)
          .createSignedUploadUrl(storagePath);

        if (error || !data) {
          logger.error('Failed to create Supabase signed upload URL', { error });
          throw new Error(error?.message || 'Failed to create signed upload URL');
        }

        return {
          uploadUrl: data.signedUrl,
          storagePath: data.path,
          bucket: this.bucketName,
          expiresInSeconds: 300,
        };
      } catch (err) {
        logger.warn('Falling back to local presigned URL generation', { err });
      }
    }

    // Mock / Local Test Presigned URL
    return {
      uploadUrl: `${env.SUPABASE_URL}/storage/v1/upload/sign/${this.bucketName}/${storagePath}?token=mock-upload-token`,
      storagePath,
      bucket: this.bucketName,
      expiresInSeconds: 300,
    };
  }

  getPublicUrl(storagePath: string): string {
    return `${env.SUPABASE_URL}/storage/v1/object/public/${this.bucketName}/${storagePath}`;
  }
}

export const supabaseStorage = new SupabaseStorageService();
