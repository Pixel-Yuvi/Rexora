import crypto from 'node:crypto';
import { NotFoundError } from '../../utils/problemDetails.js';
import { LocalStorageAdapter } from './localStorageAdapter.js';
import { TelegramBotAdapter } from './telegramBotAdapter.js';
import { TeraboxAdapter } from './teraboxAdapter.js';
import {
  redactSecrets,
  StorageCapabilities,
  StorageConnectionConfig,
  StorageConnectionStatus,
  StorageDeleteResult,
  StorageDownloadResult,
  StorageFileEntry,
  StorageListOptions,
  StorageListResult,
  StorageProviderAdapter,
  StorageProviderId,
  StorageQuota,
  StorageUploadInput,
  StorageUploadResult,
  StorageVerifyResult,
} from './types.js';

export interface StorageOperationRecord {
  action: string;
  status: 'ok' | 'error';
  at: string;
  message?: string;
}

export interface StorageDeviceSummary {
  connectionId: string;
  workspaceId: string;
  providerId: StorageProviderId;
  displayName: string;
  status: StorageConnectionStatus;
  destination: string | null;
  isDefault: boolean;
  capabilities: StorageCapabilities;
  quota: StorageQuota;
  lastOperation: StorageOperationRecord | null;
  connectedAt: string | null;
  metadata?: Record<string, string | number | boolean | null>;
  createdAt: string;
  updatedAt: string;
}

export interface StorageProviderCatalogEntry {
  providerId: StorageProviderId;
  displayName: string;
  available: boolean;
  capabilities: StorageCapabilities;
}

interface RegisteredDevice {
  connectionId: string;
  workspaceId: string;
  providerId: StorageProviderId;
  displayName: string;
  isDefault: boolean;
  adapter: StorageProviderAdapter;
  lastOperation: StorageOperationRecord | null;
  encryptedConfigNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export type StorageAdapterFactory = (providerId: StorageProviderId) => StorageProviderAdapter;

function defaultAdapterFactory(providerId: StorageProviderId): StorageProviderAdapter {
  switch (providerId) {
    case 'local':
      return new LocalStorageAdapter();
    case 'telegram_bot':
      return new TelegramBotAdapter();
    case 'terabox':
      return new TeraboxAdapter();
  }
}

/**
 * Workspace-scoped storage device registry coordinating connected storage providers.
 *
 * NOTE: Connections are held in memory for Phase 1 so no local JSON files are written
 * (per PROJECT_RULES.md §1.4). Production persistence will store safe metadata plus
 * AES-256-GCM encrypted config envelopes in a Supabase PostgreSQL `storage_connections` table.
 */
export class StorageHub {
  private readonly workspaces = new Map<string, Map<string, RegisteredDevice>>();
  private readonly adapterFactory: StorageAdapterFactory;

  constructor(options: { adapterFactory?: StorageAdapterFactory } = {}) {
    this.adapterFactory = options.adapterFactory ?? defaultAdapterFactory;
  }

  public getProviderCatalog(): StorageProviderCatalogEntry[] {
    const providers: StorageProviderId[] = ['local', 'telegram_bot', 'terabox'];
    return providers.map((providerId) => {
      const adapter = this.adapterFactory(providerId);
      const capabilities = adapter.getCapabilities();
      return {
        providerId,
        displayName: adapter.displayName,
        available: capabilities.supportsConnect,
        capabilities,
      };
    });
  }

  private getWorkspaceMap(workspaceId: string): Map<string, RegisteredDevice> {
    let map = this.workspaces.get(workspaceId);
    if (!map) {
      map = new Map();
      this.workspaces.set(workspaceId, map);
    }
    return map;
  }

  private requireDevice(workspaceId: string, connectionId: string): RegisteredDevice {
    const device = this.workspaces.get(workspaceId)?.get(connectionId);
    if (!device) {
      throw new NotFoundError(
        `Storage connection '${connectionId}' was not found in this workspace.`,
      );
    }
    return device;
  }

  private recordOperation(
    device: RegisteredDevice,
    action: string,
    status: 'ok' | 'error',
    message?: string,
  ): void {
    const at = new Date().toISOString();
    device.lastOperation = {
      action,
      status,
      at,
      ...(message ? { message: redactSecrets(message) } : {}),
    };
    device.updatedAt = at;
  }

  private async toSummary(device: RegisteredDevice): Promise<StorageDeviceSummary> {
    const state = device.adapter.getConnectionStatus();
    let quota: StorageQuota;
    try {
      quota = await device.adapter.getQuota();
    } catch (err) {
      quota = {
        supported: false,
        usedBytes: null,
        availableBytes: null,
        totalBytes: null,
        fileCount: null,
        measuredAt: new Date().toISOString(),
        note: err instanceof Error ? redactSecrets(err.message) : 'Quota unavailable.',
      };
    }

    return {
      connectionId: device.connectionId,
      workspaceId: device.workspaceId,
      providerId: device.providerId,
      displayName: device.displayName,
      status: state.status,
      destination: state.destination,
      isDefault: device.isDefault,
      capabilities: device.adapter.getCapabilities(),
      quota,
      lastOperation: device.lastOperation ? { ...device.lastOperation } : null,
      connectedAt: state.connectedAt,
      ...(state.metadata ? { metadata: { ...state.metadata } } : {}),
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }

  private clearDefault(workspaceId: string): void {
    const map = this.workspaces.get(workspaceId);
    if (!map) return;
    for (const item of map.values()) {
      if (item.isDefault) {
        item.isDefault = false;
        item.updatedAt = new Date().toISOString();
      }
    }
  }

  public async connectDevice(params: {
    workspaceId: string;
    providerId: StorageProviderId;
    displayName?: string;
    setAsDefault?: boolean;
    config: Omit<StorageConnectionConfig, 'workspaceId'>;
  }): Promise<StorageDeviceSummary> {
    const adapter = this.adapterFactory(params.providerId);
    // Let unconfigured / pending-approval adapters (e.g. TeraBox 501) fail BEFORE registration.
    await adapter.connect({
      ...params.config,
      workspaceId: params.workspaceId,
    });

    const map = this.getWorkspaceMap(params.workspaceId);
    const shouldBeDefault = Boolean(params.setAsDefault) || map.size === 0;
    if (shouldBeDefault) {
      this.clearDefault(params.workspaceId);
    }

    const now = new Date().toISOString();
    const connectionId = crypto.randomUUID();
    const encryptedConfigNote =
      adapter instanceof TelegramBotAdapter ? adapter.getEncryptedConfigNote() : null;

    const device: RegisteredDevice = {
      connectionId,
      workspaceId: params.workspaceId,
      providerId: params.providerId,
      displayName: params.displayName?.trim() || adapter.displayName,
      isDefault: shouldBeDefault,
      adapter,
      lastOperation: { action: 'connect', status: 'ok', at: now },
      encryptedConfigNote,
      createdAt: now,
      updatedAt: now,
    };

    map.set(connectionId, device);
    return this.toSummary(device);
  }

  public async listDevices(workspaceId: string): Promise<StorageDeviceSummary[]> {
    const map = this.workspaces.get(workspaceId);
    if (!map || map.size === 0) return [];
    const results: StorageDeviceSummary[] = [];
    for (const device of map.values()) {
      results.push(await this.toSummary(device));
    }
    return results;
  }

  public async getDevice(workspaceId: string, connectionId: string): Promise<StorageDeviceSummary> {
    const device = this.requireDevice(workspaceId, connectionId);
    return this.toSummary(device);
  }

  public async getDefaultUploadTarget(workspaceId: string): Promise<StorageDeviceSummary | null> {
    const map = this.workspaces.get(workspaceId);
    if (!map) return null;
    for (const device of map.values()) {
      if (device.isDefault && device.adapter.getConnectionStatus().status === 'connected') {
        return this.toSummary(device);
      }
    }
    return null;
  }

  public async setDefaultDevice(
    workspaceId: string,
    connectionId: string,
  ): Promise<StorageDeviceSummary> {
    const device = this.requireDevice(workspaceId, connectionId);
    this.clearDefault(workspaceId);
    device.isDefault = true;
    this.recordOperation(device, 'set_default', 'ok');
    return this.toSummary(device);
  }

  public async reconnectDevice(
    workspaceId: string,
    connectionId: string,
    config: Omit<StorageConnectionConfig, 'workspaceId'>,
  ): Promise<StorageDeviceSummary> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      await device.adapter.connect({ ...config, workspaceId });
      device.encryptedConfigNote =
        device.adapter instanceof TelegramBotAdapter
          ? device.adapter.getEncryptedConfigNote()
          : null;
      this.recordOperation(device, 'reconnect', 'ok');
    } catch (err) {
      if (device.adapter instanceof TelegramBotAdapter) {
        device.encryptedConfigNote = device.adapter.getEncryptedConfigNote();
      }
      this.recordOperation(
        device,
        'reconnect',
        'error',
        err instanceof Error ? err.message : 'Reconnect failed.',
      );
      throw err;
    }
    return this.toSummary(device);
  }

  public async disconnectDevice(
    workspaceId: string,
    connectionId: string,
  ): Promise<StorageDeviceSummary> {
    const device = this.requireDevice(workspaceId, connectionId);
    await device.adapter.disconnect();
    device.encryptedConfigNote = null;
    device.isDefault = false;
    this.recordOperation(device, 'disconnect', 'ok');
    return this.toSummary(device);
  }

  public async removeDevice(workspaceId: string, connectionId: string): Promise<void> {
    const device = this.requireDevice(workspaceId, connectionId);
    await device.adapter.disconnect();
    device.encryptedConfigNote = null;
    this.workspaces.get(workspaceId)?.delete(connectionId);
  }

  public async verifyDevice(
    workspaceId: string,
    connectionId: string,
  ): Promise<StorageVerifyResult> {
    const device = this.requireDevice(workspaceId, connectionId);
    const result = await device.adapter.verifyConnection();
    this.recordOperation(
      device,
      'verify',
      result.ok ? 'ok' : 'error',
      result.error,
    );
    return result;
  }

  public async getQuota(workspaceId: string, connectionId: string): Promise<StorageQuota> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      const quota = await device.adapter.getQuota();
      this.recordOperation(device, 'get_quota', 'ok');
      return quota;
    } catch (err) {
      this.recordOperation(
        device,
        'get_quota',
        'error',
        err instanceof Error ? err.message : 'Failed to read quota.',
      );
      throw err;
    }
  }

  public async listFiles(
    workspaceId: string,
    connectionId: string,
    options?: StorageListOptions,
  ): Promise<StorageListResult> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      const result = await device.adapter.listFiles(options);
      this.recordOperation(device, 'list_files', 'ok');
      return result;
    } catch (err) {
      this.recordOperation(
        device,
        'list_files',
        'error',
        err instanceof Error ? err.message : 'Failed to list files.',
      );
      throw err;
    }
  }

  public async getFileMetadata(
    workspaceId: string,
    connectionId: string,
    fileRef: string,
  ): Promise<StorageFileEntry> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      const entry = await device.adapter.getFileMetadata(fileRef);
      this.recordOperation(device, 'get_metadata', 'ok');
      return entry;
    } catch (err) {
      this.recordOperation(
        device,
        'get_metadata',
        'error',
        err instanceof Error ? err.message : 'Failed to read metadata.',
      );
      throw err;
    }
  }

  public async upload(
    workspaceId: string,
    connectionId: string,
    input: StorageUploadInput,
  ): Promise<StorageUploadResult> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      const result = await device.adapter.upload(input);
      this.recordOperation(device, 'upload', 'ok');
      return result;
    } catch (err) {
      this.recordOperation(
        device,
        'upload',
        'error',
        err instanceof Error ? err.message : 'Upload failed.',
      );
      throw err;
    }
  }

  public async download(
    workspaceId: string,
    connectionId: string,
    fileRef: string,
  ): Promise<StorageDownloadResult> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      const result = await device.adapter.download(fileRef);
      this.recordOperation(device, 'download', 'ok');
      return result;
    } catch (err) {
      this.recordOperation(
        device,
        'download',
        'error',
        err instanceof Error ? err.message : 'Download failed.',
      );
      throw err;
    }
  }

  public async deleteFile(
    workspaceId: string,
    connectionId: string,
    fileRef: string,
  ): Promise<StorageDeleteResult> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      const result = await device.adapter.delete(fileRef);
      this.recordOperation(device, 'delete', 'ok');
      return result;
    } catch (err) {
      this.recordOperation(
        device,
        'delete',
        'error',
        err instanceof Error ? err.message : 'Delete failed.',
      );
      throw err;
    }
  }

  public async createFolder(
    workspaceId: string,
    connectionId: string,
    folderPath: string,
  ): Promise<StorageFileEntry> {
    const device = this.requireDevice(workspaceId, connectionId);
    try {
      const entry = await device.adapter.createFolder(folderPath);
      this.recordOperation(device, 'create_folder', 'ok');
      return entry;
    } catch (err) {
      this.recordOperation(
        device,
        'create_folder',
        'error',
        err instanceof Error ? err.message : 'Create folder failed.',
      );
      throw err;
    }
  }
}

export const storageHub = new StorageHub();
