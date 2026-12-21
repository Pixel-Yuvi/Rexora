'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import type { SocialPlatform } from '@/types/channels';
import { Check, Copy, Hash, Layers, Plus, Sparkles, Trash2 } from 'lucide-react';

const HASHTAG_VAULT_STORAGE_KEY = 'rexora_hashtag_vault_v1';

interface HashtagSet {
  id: string;
  name: string;
  category: string;
  tags: string[];
  isCustom?: boolean;
}

const DEFAULT_HASHTAG_SETS: readonly HashtagSet[] = [
  {
    id: 'vault_creator_launch',
    name: 'Creator Launch',
    category: 'Launch',
    tags: ['#creatorlaunch', '#contentcreator', '#digitalcreator', '#launchday', '#behindthelaunch'],
  },
  {
    id: 'vault_saas_tech',
    name: 'SaaS / Tech',
    category: 'Growth',
    tags: ['#saas', '#buildinpublic', '#indiehackers', '#productlaunch', '#techfounders'],
  },
  {
    id: 'vault_bts',
    name: 'Behind the Scenes',
    category: 'Story',
    tags: ['#behindthescenes', '#bts', '#workflow', '#dayinthelife', '#studiochronicles'],
  },
  {
    id: 'vault_reels_growth',
    name: 'Reels Growth',
    category: 'Video',
    tags: ['#reelsgrowth', '#shortformvideo', '#reelsstrategy', '#explorepage', '#viralreels'],
  },
] as const;

type RemixTab = 'x_thread' | 'linkedin' | 'instagram' | 'youtube_shorts';

interface ContentRemixerPanelProps {
  currentCaption: string;
  selectedPlatforms: SocialPlatform[];
  onApplyCaption: (nextText: string) => void;
  onApplyPlatformOverride: (platform: SocialPlatform, nextText: string) => void;
}

function normalizeTag(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '');
  if (!cleaned) return null;
  return `#${cleaned.toLowerCase()}`;
}

function parseTagList(input: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of input.split(/[\s,]+/)) {
    const tag = normalizeTag(part);
    if (tag && !seen.has(tag)) {
      seen.add(tag);
      result.push(tag);
    }
  }
  return result;
}

function extractSentences(rawCaption: string): string[] {
  const compact = rawCaption.replace(/\s+/g, ' ').trim();
  if (!compact) return [];
  const parts = compact
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [compact];
}

function stripInlineHashtags(text: string): string {
  return text.replace(/#[\p{L}\p{N}_]+/gu, '').replace(/\s+/g, ' ').trim();
}

function extractInlineHashtags(text: string): string[] {
  const matches = text.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  return Array.from(new Set(matches.map((tag) => tag.toLowerCase())));
}

function sliceHardByLength(text: string, maxLen: number): string[] {
  const limit = Math.max(1, maxLen);
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += limit) {
    chunks.push(text.slice(i, i + limit));
  }
  return chunks;
}

function splitCaptionIntoChunks(rawCaption: string, maxBodyLen: number): string[] {
  const limit = Math.max(20, maxBodyLen);
  const sentences = extractSentences(rawCaption);
  if (sentences.length === 0) {
    return ['Write a draft caption above to split it into an X thread.'];
  }

  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const sentence of sentences) {
    if (sentence.length <= limit) {
      const candidate = current ? `${current} ${sentence}` : sentence;
      if (candidate.length <= limit) {
        current = candidate;
      } else {
        pushCurrent();
        current = sentence;
      }
      continue;
    }

    // Sentence exceeds single tweet budget: fall back to word boundaries.
    const words = sentence.split(/\s+/).filter(Boolean);
    for (const word of words) {
      if (word.length > limit) {
        pushCurrent();
        const slices = sliceHardByLength(word, limit);
        for (let idx = 0; idx < slices.length - 1; idx++) {
          chunks.push(slices[idx]!);
        }
        current = slices[slices.length - 1] ?? '';
        continue;
      }
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= limit) {
        current = candidate;
      } else {
        pushCurrent();
        current = word;
      }
    }
  }

  pushCurrent();
  return chunks;
}

function splitIntoXThread(rawCaption: string, maxChars = 280): string[] {
  const clean = rawCaption.replace(/\s+/g, ' ').trim();
  if (!clean) {
    return ['Draft your message above to generate a numbered X thread (<=280 chars each).'];
  }

  // Two-pass loop so suffix length stays exact if chunk count grows (e.g. 9 -> 10).
  let suffixReserve = 4; // " 1/1"
  let numbered: string[] = [];

  for (let pass = 0; pass < 3; pass++) {
    const chunks = splitCaptionIntoChunks(clean, maxChars - suffixReserve);
    const total = chunks.length;
    const neededReserve = ` ${total}/${total}`.length;
    numbered = chunks.map((chunk, idx) => `${chunk} ${idx + 1}/${total}`);
    if (neededReserve <= suffixReserve && numbered.every((t) => t.length <= maxChars)) {
      return numbered;
    }
    suffixReserve = neededReserve;
  }

  const finalTotal = numbered.length || 1;
  return numbered.map((item, idx) => {
    const suffix = ` ${idx + 1}/${finalTotal}`;
    const body = item.replace(/\s+\d+\/\d+$/, '');
    return `${body.slice(0, Math.max(1, maxChars - suffix.length)).trimEnd()}${suffix}`;
  });
}

function buildLinkedInVariant(rawCaption: string): string {
  const clean = rawCaption.trim();
  if (!clean) {
    return 'Write a draft above to generate a structured LinkedIn long-form post.';
  }

  const inlineTags = extractInlineHashtags(clean).slice(0, 3);
  const bodyOnly = stripInlineHashtags(clean);
  const sentences = extractSentences(bodyOnly);
  const hook = sentences[0] ?? bodyOnly;
  const remaining = sentences.slice(1);

  const takeaways =
    remaining.length > 0
      ? remaining.slice(0, 4).map((line) => `-> ${line}`)
      : [
          '-> Focused on clear execution over noise.',
          '-> Designed for repeatable team workflows.',
          '-> Built to ship with measurable clarity.',
        ];

  const blocks = [
    hook,
    '',
    'Key takeaways:',
    takeaways.join('\n'),
    '',
    'What is the biggest bottleneck in your publishing workflow right now?',
  ];

  if (inlineTags.length > 0) {
    blocks.push('', inlineTags.join(' '));
  }

  return blocks.join('\n').slice(0, 3000);
}

function buildInstagramVariant(rawCaption: string, vaultTags: string[]): string {
  const clean = rawCaption.trim();
  if (!clean) {
    return 'Write a draft above to generate an Instagram caption with line breaks and hashtags.';
  }

  const existingTags = extractInlineHashtags(clean);
  const bodyOnly = stripInlineHashtags(clean);
  const sentences = extractSentences(bodyOnly);
  const hook = sentences[0] ?? bodyOnly;
  const rest = sentences.slice(1).join(' ');

  const mergedTags = Array.from(new Set([...existingTags, ...vaultTags])).slice(0, 10);
  const blocks = [hook];
  if (rest) {
    blocks.push('', rest);
  }
  blocks.push('', 'Save this post for your next release sprint and tag a teammate who needs it.');
  if (mergedTags.length > 0) {
    blocks.push('', mergedTags.join(' '));
  }

  return blocks.join('\n').slice(0, 2200);
}

function trimToWordBoundary(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen).trimEnd();
  const lastSpace = sliced.lastIndexOf(' ');
  return lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace).trimEnd() : sliced;
}

function buildYouTubeShortsVariant(
  rawCaption: string,
  vaultTags: string[],
): { title: string; description: string } {
  const clean = rawCaption.trim();
  if (!clean) {
    return {
      title: 'Add a draft caption to generate a Shorts title #Shorts',
      description: 'Write your caption above to generate a YouTube Shorts title and description.',
    };
  }

  const existingTags = extractInlineHashtags(clean);
  const bodyOnly = stripInlineHashtags(clean);
  const sentences = extractSentences(bodyOnly);
  const baseHeadline = (sentences[0] ?? bodyOnly).replace(/[.]+$/, '');
  const shortsSuffix = ' #Shorts';
  const titleBody = trimToWordBoundary(baseHeadline, 100 - shortsSuffix.length);
  const title = baseHeadline.toLowerCase().includes('#shorts')
    ? trimToWordBoundary(baseHeadline, 100)
    : `${titleBody}${shortsSuffix}`;

  const mergedTags = Array.from(
    new Set(['#shorts', ...existingTags, ...vaultTags.slice(0, 4)]),
  ).slice(0, 6);

  const descriptionLines = [
    bodyOnly,
    '',
    'Watch till the end for the full breakdown.',
    'Subscribe for weekly creator workflows and launch notes.',
    '',
    mergedTags.join(' '),
  ];

  return {
    title,
    description: descriptionLines.join('\n').slice(0, 5000),
  };
}

function loadCustomSetsFromStorage(): HashtagSet[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HASHTAG_VAULT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: HashtagSet[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as { id?: unknown }).id === 'string' &&
        typeof (item as { name?: unknown }).name === 'string' &&
        typeof (item as { category?: unknown }).category === 'string' &&
        Array.isArray((item as { tags?: unknown }).tags)
      ) {
        const rawTags = (item as { tags: unknown[] }).tags.filter(
          (t): t is string => typeof t === 'string',
        );
        const normalized = parseTagList(rawTags.join(' '));
        if (normalized.length > 0) {
          valid.push({
            id: (item as { id: string }).id,
            name: (item as { name: string }).name.trim(),
            category: (item as { category: string }).category.trim() || 'Custom',
            tags: normalized,
            isCustom: true,
          });
        }
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export const ContentRemixerPanel: React.FC<ContentRemixerPanelProps> = ({
  currentCaption,
  selectedPlatforms,
  onApplyCaption,
  onApplyPlatformOverride,
}) => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<RemixTab>('x_thread');
  const [customSets, setCustomSets] = useState<HashtagSet[]>([]);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [selectedVaultId, setSelectedVaultId] = useState<string>(DEFAULT_HASHTAG_SETS[0]!.id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [newSetName, setNewSetName] = useState('');
  const [newSetCategory, setNewSetCategory] = useState('Custom');
  const [newSetTags, setNewSetTags] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setCustomSets(loadCustomSetsFromStorage());
    setHasLoadedStorage(true);
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(HASHTAG_VAULT_STORAGE_KEY, JSON.stringify(customSets));
    } catch {
      // Ignore storage quota or private-browsing failures.
    }
  }, [customSets, hasLoadedStorage]);

  const allVaultSets = useMemo(
    () => [...DEFAULT_HASHTAG_SETS, ...customSets],
    [customSets],
  );

  const activeVaultSet = useMemo(
    () => allVaultSets.find((s) => s.id === selectedVaultId) ?? allVaultSets[0]!,
    [allVaultSets, selectedVaultId],
  );

  const xThread = useMemo(() => splitIntoXThread(currentCaption, 280), [currentCaption]);
  const linkedinText = useMemo(() => buildLinkedInVariant(currentCaption), [currentCaption]);
  const instagramText = useMemo(
    () => buildInstagramVariant(currentCaption, activeVaultSet.tags),
    [currentCaption, activeVaultSet.tags],
  );
  const youtubeShorts = useMemo(
    () => buildYouTubeShortsVariant(currentCaption, activeVaultSet.tags),
    [currentCaption, activeVaultSet.tags],
  );

  const handleCopy = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
      addToast({
        type: 'success',
        title: 'Copied to Clipboard',
        message: `${label} copied.`,
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Clipboard Unavailable',
        message: 'Select the variant text manually to copy.',
      });
    }
  };

  const handleInsertVaultSet = (setItem: HashtagSet) => {
    const existingLower = new Set(extractInlineHashtags(currentCaption));
    const missing = setItem.tags.filter((tag) => !existingLower.has(tag.toLowerCase()));
    if (missing.length === 0) {
      addToast({
        type: 'info',
        title: 'Hashtags Already Included',
        message: `All tags from "${setItem.name}" are already in your draft.`,
      });
      return;
    }
    const separator = currentCaption.trim().length > 0 ? '\n\n' : '';
    onApplyCaption(`${currentCaption.trimEnd()}${separator}${missing.join(' ')}`);
    addToast({
      type: 'success',
      title: 'Hashtag Pack Inserted',
      message: `Added ${missing.length} tags from "${setItem.name}".`,
    });
  };

  const handleAddCustomSet = () => {
    const trimmedName = newSetName.trim();
    const parsedTags = parseTagList(newSetTags);
    if (!trimmedName) {
      addToast({
        type: 'error',
        title: 'Set Name Required',
        message: 'Enter a name for the custom hashtag set.',
      });
      return;
    }
    if (parsedTags.length === 0) {
      addToast({
        type: 'error',
        title: 'Hashtags Required',
        message: 'Enter at least one hashtag separated by spaces or commas.',
      });
      return;
    }
    const created: HashtagSet = {
      id: `vault_custom_${Date.now()}`,
      name: trimmedName,
      category: newSetCategory.trim() || 'Custom',
      tags: parsedTags,
      isCustom: true,
    };
    setCustomSets((prev) => [...prev, created]);
    setSelectedVaultId(created.id);
    setNewSetName('');
    setNewSetCategory('Custom');
    setNewSetTags('');
    setShowAddForm(false);
    addToast({
      type: 'success',
      title: 'Hashtag Set Saved',
      message: `Saved "${created.name}" (${created.tags.length} tags) in local storage.`,
    });
  };

  const handleDeleteCustomSet = (id: string, name: string) => {
    setCustomSets((prev) => prev.filter((item) => item.id !== id));
    if (selectedVaultId === id) {
      setSelectedVaultId(DEFAULT_HASHTAG_SETS[0]!.id);
    }
    addToast({
      type: 'info',
      title: 'Hashtag Set Deleted',
      message: `Removed "${name}" from your vault.`,
    });
  };

  const tabs: ReadonlyArray<{ id: RemixTab; label: string; meta: string }> = [
    { id: 'x_thread', label: 'X Thread', meta: `${xThread.length} tweets` },
    { id: 'linkedin', label: 'LinkedIn', meta: `${linkedinText.length} chars` },
    { id: 'instagram', label: 'Instagram', meta: `${instagramText.length} chars` },
    { id: 'youtube_shorts', label: 'YT Shorts', meta: `${youtubeShorts.title.length}/100` },
  ];

  return (
    <Card className="border-border bg-surface">
      <CardHeader className="pb-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <span>Multi-Platform Remixer &amp; Hashtag Vault</span>
            </CardTitle>
            <CardDescription className="text-[11px] font-mono mt-0.5">
              Deterministic client-side formatting · Zero external API calls · Instant preview
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px] border-primary/35 text-primary w-fit">
            <Sparkles className="w-3 h-3" />
            Client-Side · Instant
          </Badge>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground border-primary font-semibold'
                  : 'bg-surface-elevated border-border text-muted hover:text-foreground'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] font-mono ${
                  activeTab === tab.id ? 'text-primary-foreground/80' : 'text-muted'
                }`}
              >
                {tab.meta}
              </span>
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Variant Output */}
        {activeTab === 'x_thread' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-muted">
                Split on sentence &amp; word boundaries (strict &lt;=280 chars per tweet)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void handleCopy('x_all', xThread.join('\n\n---\n\n'), 'Full X thread')
                  }
                  className="h-7 px-2.5 text-[11px] gap-1"
                >
                  {copiedId === 'x_all' ? (
                    <Check className="w-3 h-3 text-success" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  Copy Thread
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onApplyCaption(xThread.join('\n\n'))}
                  className="h-7 px-2.5 text-[11px]"
                >
                  Apply Thread
                </Button>
              </div>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
              {xThread.map((tweet, idx) => (
                <div
                  key={`${idx}_${tweet.slice(0, 12)}`}
                  className="rounded-xl border border-border bg-surface-elevated/70 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-muted">
                    <span className="text-primary font-semibold">Tweet {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <span className={tweet.length > 280 ? 'text-danger font-bold' : ''}>
                        {tweet.length}/280
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(`x_${idx}`, tweet, `Tweet ${idx + 1}`)}
                        className="hover:text-foreground inline-flex items-center gap-1"
                      >
                        {copiedId === `x_${idx}` ? (
                          <Check className="w-3 h-3 text-success" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyCaption(tweet)}
                        className="text-primary hover:underline font-semibold"
                      >
                        Use
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                    {tweet}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'linkedin' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-muted">
                Hook + spaced takeaways + CTA ({linkedinText.length.toLocaleString()}/3,000)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopy('li', linkedinText, 'LinkedIn variant')}
                  className="h-7 px-2.5 text-[11px] gap-1"
                >
                  {copiedId === 'li' ? (
                    <Check className="w-3 h-3 text-success" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  Copy
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onApplyCaption(linkedinText)}
                  className="h-7 px-2.5 text-[11px]"
                >
                  Apply to Editor
                </Button>
              </div>
            </div>
            <pre className="rounded-xl border border-border bg-surface-elevated/70 p-3 text-xs text-foreground font-sans leading-relaxed whitespace-pre-wrap">
              {linkedinText}
            </pre>
          </div>
        )}

        {activeTab === 'instagram' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] font-mono text-muted">
                <span>Pack:</span>
                <select
                  value={activeVaultSet.id}
                  onChange={(e) => setSelectedVaultId(e.target.value)}
                  aria-label="Instagram hashtag vault pack"
                  className="px-2 py-1 rounded-md border border-border bg-surface-elevated text-[11px] text-foreground"
                >
                  {allVaultSets.map((setItem) => (
                    <option key={setItem.id} value={setItem.id}>
                      {setItem.name} ({setItem.tags.length})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopy('ig', instagramText, 'Instagram variant')}
                  className="h-7 px-2.5 text-[11px] gap-1"
                >
                  {copiedId === 'ig' ? (
                    <Check className="w-3 h-3 text-success" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  Copy
                </Button>
                {selectedPlatforms.includes('instagram') && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => onApplyPlatformOverride('instagram', instagramText)}
                    className="h-7 px-2.5 text-[11px]"
                  >
                    Set IG Override
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onApplyCaption(instagramText)}
                  className="h-7 px-2.5 text-[11px]"
                >
                  Apply to Editor
                </Button>
              </div>
            </div>
            <pre className="rounded-xl border border-border bg-surface-elevated/70 p-3 text-xs text-foreground font-sans leading-relaxed whitespace-pre-wrap">
              {instagramText}
            </pre>
            <p className="text-[10px] font-mono text-muted">
              {instagramText.length.toLocaleString()} / 2,200 characters
            </p>
          </div>
        )}

        {activeTab === 'youtube_shorts' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-muted">
                Title &lt;=100 chars + structured description
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void handleCopy(
                      'yt_all',
                      `${youtubeShorts.title}\n\n${youtubeShorts.description}`,
                      'YouTube Shorts copy',
                    )
                  }
                  className="h-7 px-2.5 text-[11px] gap-1"
                >
                  {copiedId === 'yt_all' ? (
                    <Check className="w-3 h-3 text-success" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  Copy All
                </Button>
                {selectedPlatforms.includes('youtube') && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onApplyPlatformOverride('youtube', youtubeShorts.description)
                    }
                    className="h-7 px-2.5 text-[11px]"
                  >
                    Set YT Override
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onApplyCaption(youtubeShorts.description)}
                  className="h-7 px-2.5 text-[11px]"
                >
                  Apply Description
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface-elevated/70 p-3 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-muted">
                <span className="text-primary font-semibold">SHORTS TITLE</span>
                <span>{youtubeShorts.title.length}/100</span>
              </div>
              <p className="text-xs font-semibold text-foreground">{youtubeShorts.title}</p>
            </div>

            <div className="rounded-xl border border-border bg-surface-elevated/70 p-3 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-muted">
                <span className="text-primary font-semibold">DESCRIPTION</span>
                <span>{youtubeShorts.description.length.toLocaleString()}/5,000</span>
              </div>
              <pre className="text-xs text-foreground font-sans leading-relaxed whitespace-pre-wrap">
                {youtubeShorts.description}
              </pre>
            </div>
          </div>
        )}

        {/* Hashtag Vault */}
        <div className="pt-3 border-t border-border/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Hash className="w-3.5 h-3.5 text-primary" />
              <span>Hashtag Vault</span>
              <span className="text-[10px] font-mono font-normal text-muted">
                ({allVaultSets.length} sets · persisted locally)
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="h-7 px-2.5 text-[11px] gap-1"
            >
              <Plus className="w-3 h-3" />
              {showAddForm ? 'Cancel' : 'New Set'}
            </Button>
          </div>

          {showAddForm && (
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  placeholder="Set name (e.g. Product Teaser)"
                  value={newSetName}
                  onChange={(e) => setNewSetName(e.target.value)}
                  className="text-xs h-8"
                  aria-label="Custom hashtag set name"
                />
                <Input
                  placeholder="Category (e.g. Campaign)"
                  value={newSetCategory}
                  onChange={(e) => setNewSetCategory(e.target.value)}
                  className="text-xs h-8"
                  aria-label="Custom hashtag set category"
                />
              </div>
              <Input
                placeholder="#tag1 #tag2 #tag3 (space or comma separated)"
                value={newSetTags}
                onChange={(e) => setNewSetTags(e.target.value)}
                className="text-xs font-mono h-8"
                aria-label="Custom hashtags"
              />
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddCustomSet}
                  className="h-7 px-3 text-[11px] gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Save to Vault
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {allVaultSets.map((setItem) => {
              const isSelectedForIg = setItem.id === activeVaultSet.id;
              return (
                <div
                  key={setItem.id}
                  className={`rounded-xl border p-2.5 space-y-2 transition-colors ${
                    isSelectedForIg
                      ? 'border-primary/45 bg-primary/5'
                      : 'border-border bg-surface-elevated/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-foreground truncate">
                          {setItem.name}
                        </p>
                        <Badge variant="neutral" className="text-[9px] px-1.5 py-0">
                          {setItem.category}
                        </Badge>
                      </div>
                      <p className="text-[10px] font-mono text-muted mt-0.5 line-clamp-2">
                        {setItem.tags.join(' ')}
                      </p>
                    </div>
                    {setItem.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomSet(setItem.id, setItem.name)}
                        aria-label={`Delete ${setItem.name} hashtag set`}
                        className="p-1 text-muted hover:text-danger transition-colors shrink-0"
                        title="Delete custom set"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedVaultId(setItem.id)}
                      className="text-[10px] font-mono text-muted hover:text-primary transition-colors"
                    >
                      {isSelectedForIg ? 'Active for IG Remix' : 'Use in IG Remix'}
                    </button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleInsertVaultSet(setItem)}
                      className="h-6 px-2 text-[10px] gap-1"
                    >
                      Insert into Caption
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
