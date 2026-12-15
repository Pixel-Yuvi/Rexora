import { MediaAssetRecord } from '../database/repository.js';
import { getMediaRepository } from '../database/persistentRepositories.js';
import { supabaseStorage, PresignedUploadResponse } from '../integrations/supabase.js';
import { ForbiddenError, BadRequestError, NotFoundError } from '../utils/problemDetails.js';
import { WorkspaceRole } from '../types/auth.js';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class MediaService {
  async getUploadUrl(params: {
    workspaceId: string;
    folderId?: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
  }): Promise<PresignedUploadResponse> {
    return supabaseStorage.createPresignedUploadUrl(params);
  }

  async confirmUpload(params: {
    workspaceId: string;
    folderId?: string;
    storagePath: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    uploaderId: string;
    accessToken?: string;
  }): Promise<MediaAssetRecord> {
    if (params.storagePath.includes('..') || params.storagePath.includes('\\')) {
      throw new BadRequestError(
        'Invalid storage path format: Directory traversal sequences are disallowed.',
      );
    }

    // workspaceId arrives in the request body, so escape it before it becomes part of a pattern.
    const expectedPattern = new RegExp(
      `^workspaces/${escapeRegExp(params.workspaceId)}/[a-zA-Z0-9_-]+/[a-zA-Z0-9_-]+\\.[a-z0-9]+$`,
      'i',
    );
    if (!expectedPattern.test(params.storagePath)) {
      throw new ForbiddenError(
        'Storage path does not belong to the authorized workspace namespace.',
      );
    }

    if (params.folderId) {
      const safeFolder = params.folderId.replace(/[^a-zA-Z0-9_-]/g, '') || 'root';
      const pathFolder = params.storagePath.split('/')[2];
      if (pathFolder !== safeFolder) {
        throw new ForbiddenError(
          'Storage path folder does not match the requested folder namespace.',
        );
      }
    }

    const declaredMime = params.mimeType.split(';')[0]!.trim().toLowerCase();
    const verifiedObject = await supabaseStorage.verifyUploadedObject(params.storagePath);
    const effectiveMime = verifiedObject ? verifiedObject.mimeType : params.mimeType;
    const effectiveSize = verifiedObject ? verifiedObject.fileSizeBytes : params.fileSizeBytes;

    if (verifiedObject && verifiedObject.mimeType !== declaredMime) {
      throw new BadRequestError(
        'Declared media MIME type does not match the uploaded storage object.',
      );
    }

    const mediaType = supabaseStorage.validateFileParams(effectiveMime, effectiveSize);
    const publicUrl = supabaseStorage.getPublicUrl(params.storagePath);

    const created = await getMediaRepository().create(
      {
        workspaceId: params.workspaceId,
        folderId: params.folderId,
        storagePath: params.storagePath,
        publicUrl,
        fileName: params.fileName,
        mimeType: effectiveMime,
        fileSizeBytes: effectiveSize,
        mediaType,
        uploaderId: params.uploaderId,
      },
      params.accessToken,
    );

    const signed = await supabaseStorage.createSignedReadUrls([created.storagePath]);
    return {
      ...created,
      publicUrl: signed[created.storagePath] || created.publicUrl,
    };
  }

  async listMedia(workspaceId: string, accessToken?: string): Promise<MediaAssetRecord[]> {
    const items = await getMediaRepository().listByWorkspace(workspaceId, accessToken);
    const paths = items.map((item) => item.storagePath).filter(Boolean);
    const signedMap = await supabaseStorage.createSignedReadUrls(paths);
    if (Object.keys(signedMap).length === 0) {
      return items;
    }
    return items.map((item) => ({
      ...item,
      publicUrl: signedMap[item.storagePath] || item.publicUrl,
    }));
  }

  async deleteMedia(params: {
    mediaId: string;
    workspaceId: string;
    actorId: string;
    actorRole: WorkspaceRole;
    accessToken?: string;
  }): Promise<void> {
    const repo = getMediaRepository();
    const asset = await repo.getById(params.mediaId, params.workspaceId, params.accessToken);
    if (!asset) {
      throw new NotFoundError(`Media asset '${params.mediaId}' was not found in this workspace.`);
    }

    if (
      params.actorRole !== 'owner' &&
      params.actorRole !== 'admin' &&
      asset.uploaderId !== params.actorId
    ) {
      throw new ForbiddenError(
        'Only Workspace Owners, Admins, or the asset uploader can delete this media.',
      );
    }

    const deleted = await repo.delete(params.mediaId, params.workspaceId, params.accessToken);
    if (!deleted) {
      throw new NotFoundError(
        `Media asset '${params.mediaId}' was not found or could not be deleted.`,
      );
    }
    await supabaseStorage.deleteObject(asset.storagePath);
  }
}

export const mediaService = new MediaService();
