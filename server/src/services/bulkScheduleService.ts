import {
  ALL_SOCIAL_PLATFORMS,
  PLATFORM_CAPABILITY_MATRIX,
  SocialPlatform,
} from '../integrations/core/providerInterface.js';
import { getPostRepository } from '../database/persistentRepositories.js';
import { PostRecord } from '../database/repository.js';
import { WorkspaceRole } from '../types/auth.js';
import { BadRequestError } from '../utils/problemDetails.js';
import { postService } from './postService.js';

export interface BulkImportRowError {
  row: number;
  message: string;
}

export interface BulkImportResult {
  totalRows: number;
  createdCount: number;
  failedCount: number;
  created: PostRecord[];
  errors: BulkImportRowError[];
}

export interface AutoSlotSuggestion {
  slotIndex: number;
  scheduledAtUtc: string;
  localDisplay: string;
  timezone: string;
  rationale: string;
}

/**
 * RFC-4180 compliant minimal CSV parser supporting quoted fields and escaped quotes ("").
 */
export function parseCsvMatrix(rawCsv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const text = rawCsv.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) {
    rows.push(row);
  }
  return rows;
}

const VALID_PLATFORMS = new Set<string>(ALL_SOCIAL_PLATFORMS);
const VALID_STATUSES = new Set(['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SCHEDULED']);

const RECOMMENDED_UTC_HOURS_BY_PLATFORM: Record<SocialPlatform, number[]> = {
  youtube: [13, 15, 17],
  instagram: [6, 12, 14],
  facebook: [8, 12, 15],
  tiktok: [11, 14, 17],
  x: [7, 11, 16],
  linkedin: [3, 6, 11],
  twitch: [14, 16, 18],
};

export const bulkScheduleService = {
  async bulkImportCsv(
    workspaceId: string,
    authorId: string,
    csvText: string,
    options?: { accessToken?: string; actorRole?: WorkspaceRole },
  ): Promise<BulkImportResult> {
    const matrix = parseCsvMatrix(csvText);
    if (matrix.length < 2) {
      throw new BadRequestError(
        'CSV must include a header row and at least one post row (columns: title,content,targetPlatforms,scheduledAt,tags,status).',
      );
    }

    const header = matrix[0].map((h) => h.toLowerCase().trim());
    const idxContent = header.indexOf('content');
    const idxPlatforms = header.indexOf('targetplatforms');
    if (idxContent === -1 || idxPlatforms === -1) {
      throw new BadRequestError(
        'CSV header must include both "content" and "targetPlatforms" columns.',
      );
    }

    const dataRows = matrix.slice(1);
    if (dataRows.length > 500) {
      throw new BadRequestError('Bulk CSV import is limited to 500 rows per request.');
    }

    const idxTitle = header.indexOf('title');
    const idxScheduled = header.indexOf('scheduledat');
    const idxTags = header.indexOf('tags');
    const idxStatus = header.indexOf('status');

    const created: PostRecord[] = [];
    const errors: BulkImportRowError[] = [];

    for (let i = 0; i < dataRows.length; i += 1) {
      const cols = dataRows[i];
      const rowNum = i + 2; // 1-indexed including header

      try {
        const content = (cols[idxContent] || '').trim();
        if (content.length < 5) {
          throw new Error('Content must be at least 5 characters.');
        }

        const rawPlatforms = (cols[idxPlatforms] || '')
          .split(/[|;]/)
          .map((p) => p.trim().toLowerCase())
          .filter(Boolean);
        if (rawPlatforms.length === 0) {
          throw new Error('At least one target platform is required (separate with | or ;).');
        }
        const invalidPlatform = rawPlatforms.find((p) => !VALID_PLATFORMS.has(p));
        if (invalidPlatform) {
          throw new Error(`Unsupported platform "${invalidPlatform}".`);
        }
        const targetPlatforms = rawPlatforms as SocialPlatform[];

        for (const platform of targetPlatforms) {
          const cap = PLATFORM_CAPABILITY_MATRIX[platform].maxCaptionLength;
          if (content.length > cap) {
            throw new Error(
              `Content length (${content.length}) exceeds ${platform} limit of ${cap} characters.`,
            );
          }
        }

        const scheduledRaw = idxScheduled >= 0 ? (cols[idxScheduled] || '').trim() : '';
        let scheduledAt: string | undefined;
        if (scheduledRaw) {
          const dt = new Date(scheduledRaw);
          if (Number.isNaN(dt.getTime())) {
            throw new Error(`Invalid scheduledAt date "${scheduledRaw}".`);
          }
          scheduledAt = dt.toISOString();
        }

        const rawStatus = idxStatus >= 0 ? (cols[idxStatus] || '').trim().toUpperCase() : '';
        const status = rawStatus || (scheduledAt ? 'SCHEDULED' : 'DRAFT');
        if (!VALID_STATUSES.has(status)) {
          throw new Error(`Unsupported status "${status}".`);
        }

        const title = idxTitle >= 0 ? (cols[idxTitle] || '').trim() || undefined : undefined;
        const tags =
          idxTags >= 0
            ? (cols[idxTags] || '')
                .split(/[|;]/)
                .map((t) => t.trim())
                .filter(Boolean)
            : undefined;

        const post = await postService.createPost(
          workspaceId,
          authorId,
          {
            title,
            content,
            targetPlatforms,
            scheduledAt,
            tags,
            status: status as PostRecord['status'],
          },
          options,
        );
        created.push(post);
      } catch (err) {
        errors.push({
          row: rowNum,
          message: err instanceof Error ? err.message : 'Invalid row.',
        });
      }
    }

    return {
      totalRows: dataRows.length,
      createdCount: created.length,
      failedCount: errors.length,
      created,
      errors,
    };
  },

  async computeAutoSlots(
    workspaceId: string,
    params: {
      targetPlatforms: SocialPlatform[];
      count: number;
      timezone?: string;
      startAfter?: string;
    },
    accessToken?: string,
  ): Promise<AutoSlotSuggestion[]> {
    const count = Math.min(Math.max(params.count || 3, 1), 20);
    const timezone = params.timezone || 'Asia/Kolkata';

    // Validate timezone safely
    let formatter: Intl.DateTimeFormat;
    try {
      formatter = new Intl.DateTimeFormat('en-IN', {
        timeZone: timezone,
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      throw new BadRequestError(`Invalid IANA timezone "${timezone}".`);
    }

    const startBase = params.startAfter ? new Date(params.startAfter) : new Date();
    if (Number.isNaN(startBase.getTime())) {
      throw new BadRequestError('Invalid startAfter ISO date.');
    }

    // Fetch existing scheduled posts to avoid same-hour collisions
    const repo = getPostRepository();
    const { rows: existing } = await repo.listByWorkspace(
      workspaceId,
      { limit: 100, statuses: ['SCHEDULED', 'APPROVED'] },
      accessToken,
    );
    const takenHours = new Set<string>();
    for (const post of existing) {
      if (post.scheduledAt) {
        const dt = new Date(post.scheduledAt);
        if (!Number.isNaN(dt.getTime())) {
          takenHours.add(dt.toISOString().slice(0, 13)); // YYYY-MM-DDTHH
        }
      }
    }

    const preferredHours = Array.from(
      new Set(
        params.targetPlatforms.flatMap((p) => RECOMMENDED_UTC_HOURS_BY_PLATFORM[p] || [9, 13, 16]),
      ),
    ).sort((a, b) => a - b);

    const suggestions: AutoSlotSuggestion[] = [];
    const cursor = new Date(startBase.getTime());
    cursor.setUTCMinutes(0, 0, 0);
    cursor.setUTCHours(cursor.getUTCHours() + 1);

    let guardDays = 0;
    while (suggestions.length < count && guardDays < 30) {
      for (const hour of preferredHours) {
        if (suggestions.length >= count) break;
        const candidate = new Date(cursor.getTime());
        candidate.setUTCHours(hour, 0, 0, 0);
        if (candidate.getTime() <= startBase.getTime()) continue;

        const key = candidate.toISOString().slice(0, 13);
        if (takenHours.has(key)) continue;

        takenHours.add(key);
        suggestions.push({
          slotIndex: suggestions.length + 1,
          scheduledAtUtc: candidate.toISOString(),
          localDisplay: formatter.format(candidate),
          timezone,
          rationale: `Conflict-free optimal window for ${params.targetPlatforms.join(', ')}`,
        });
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      cursor.setUTCHours(0, 0, 0, 0);
      guardDays += 1;
    }

    return suggestions;
  },
};
