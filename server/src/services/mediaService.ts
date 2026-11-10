import { db, MediaAssetRecord } from '../database/repository.js';
import { supabaseStorage, PresignedUploadResponse } from '../integrations/supabase.js';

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
  }): Promise<MediaAssetRecord> {
    const mediaType = supabaseStorage.validateFileParams(params.mimeType, params.fileSizeBytes);
    const publicUrl = supabaseStorage.getPublicUrl(params.storagePath);

    const asset: MediaAssetRecord = {
      id: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      folderId: params.folderId,
      storagePath: params.storagePath,
      publicUrl,
      fileName: params.fileName,
      mimeType: params.mimeType,
      fileSizeBytes: params.fileSizeBytes,
      mediaType,
      uploaderId: params.uploaderId,
      createdAt: new Date().toISOString(),
    };

    db.media.unshift(asset);
    return asset;
  }

  async listMedia(workspaceId: string): Promise<MediaAssetRecord[]> {
    return db.media.filter((m) => m.workspaceId === workspaceId);
  }
}

export const mediaService = new MediaService();
