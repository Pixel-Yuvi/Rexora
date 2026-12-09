import { PLATFORM_CAPABILITY_MATRIX, SocialPlatform } from '../integrations/core/providerInterface.js';
import { getWorkspaceRepository } from '../database/persistentRepositories.js';
import { db } from '../database/repository.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/problemDetails.js';

export type AssistMode = 'adapt_platforms' | 'generate_hooks' | 'tighten_copy' | 'suggest_tags';

export interface AiAssistRequest {
  workspaceId: string;
  mode: AssistMode;
  topicOrDraft: string;
  targetPlatforms: SocialPlatform[];
  tone?: 'executive' | 'punchy' | 'educational' | 'launch';
}

export interface AiPlatformAdaptation {
  platform: SocialPlatform;
  title: string;
  content: string;
  hashtags: string[];
  characterLimit: number;
  estimatedLength: number;
}

export interface AiAssistResponse {
  mode: AssistMode;
  hooks: string[];
  adaptations: AiPlatformAdaptation[];
  suggestedTags: string[];
  brandVoiceApplied: string;
  provenance: 'sandbox_heuristic' | 'llm_live';
}

function sanitizePlainTextOutput(raw: string, maxLen = 2000): string {
  // Remove ASCII control characters (except newlines/tabs) & bound output length cleanly
  // eslint-disable-next-line no-control-regex
  const cleaned = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 3).trimEnd()}...` : cleaned;
}

function clampText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(0, maxLen - 3)).trimEnd()}...`;
}

function extractKeywords(text: string): string[] {
  const stopWords = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'into', 'our', 'are']);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));
  const unique = Array.from(new Set(tokens));
  return unique.slice(0, 5);
}

export interface FreeAgentDraftInput {
  prompt: string;
  tone?: 'executive' | 'punchy' | 'educational' | 'launch';
  contextCaption?: string;
}

export interface FreeAgentDraftResponse {
  reply: string;
  model: string;
  provenance: 'ofm_local_live' | 'kilo_free_live' | 'free_agent_fallback';
  latencyMs: number;
}

export class AiAssistantService {
  /**
   * Queries a zero-login anonymous free inference lane (Kilo public free gateway)
   * with a deterministic offline fallback so tests and restricted sandboxes never block.
   */
  public async generateFreeAgentDraft(input: FreeAgentDraftInput): Promise<FreeAgentDraftResponse> {
    const started = Date.now();
    const prompt = input.prompt.trim();
    const tone = input.tone || 'punchy';
    const baseCaption = (input.contextCaption || '').trim();

    if (process.env.NODE_ENV !== 'test') {
      const systemPrompt = [
        'You are Rexora Studio Free AI Agent (social content strategist).',
        `Tone: ${tone}. Reply with clean plain-text campaign copy ready to post.`,
        'No markdown fences, max 3 short paragraphs, concise hooks.',
      ].join(' ');
      const userMessage = baseCaption
        ? `Instruction: ${prompt}\n\nCurrent draft context:\n${clampText(baseCaption, 1200)}`
        : prompt;

      const lanes: Array<{
        url: string;
        model: string;
        provenance: 'ofm_local_live' | 'kilo_free_live';
        headers: Record<string, string>;
      }> = [];

      // Only route to local Our Free Model when both OFM_BASE_URL and OFM_API_KEY are explicitly set.
      if (env.OFM_BASE_URL && env.OFM_API_KEY) {
        const ofmEndpoint = `${env.OFM_BASE_URL.replace(/\/+$/, '')}/chat/completions`;
        const authHeader = { Authorization: `Bearer ${env.OFM_API_KEY.trim()}` };
        lanes.push(
          { url: ofmEndpoint, model: 'kilo-auto/free', provenance: 'ofm_local_live', headers: authHeader },
          { url: ofmEndpoint, model: 'nvidia/nemotron-3.5-lightning:free', provenance: 'ofm_local_live', headers: authHeader }
        );
      }

      for (const modelId of [
        'nvidia/nemotron-3.5-lightning:free',
        'kilo-auto/free',
        'baidu/ernie-5.5-flash-preview:free',
      ]) {
        lanes.push({
          url: 'https://api.kilo.ai/api/gateway/chat/completions',
          model: modelId,
          provenance: 'kilo_free_live',
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; RexoraStudio/1.3)' },
        });
      }

      for (const lane of lanes) {
        try {
          const resp = await fetch(lane.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...lane.headers,
            },
            body: JSON.stringify({
              model: lane.model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage },
              ],
              max_tokens: 600,
              temperature: 0.7,
              reasoning: { effort: 'none' },
            }),
            signal: AbortSignal.timeout(4500),
          });

          if (resp.ok) {
            const json = (await resp.json()) as {
              model?: string;
              choices?: Array<{ message?: { content?: string | null } }>;
            };
            const rawReply = json.choices?.[0]?.message?.content;
            const reply = rawReply ? sanitizePlainTextOutput(rawReply, 2000) : '';
            if (reply) {
              return {
                reply,
                model: json.model || lane.model,
                provenance: lane.provenance,
                latencyMs: Date.now() - started,
              };
            }
          }
        } catch {
          // Try next fast free model lane cleanly.
        }
      }
    }

    const hook = baseCaption
      ? `${tone.toUpperCase()} ANGLE: ${clampText(baseCaption.split(/[.!?]/)[0] || baseCaption, 110)}`
      : `${tone.toUpperCase()} HOOK: ${clampText(prompt, 96)}`;
    const tags = extractKeywords(`${prompt} ${baseCaption}`).map((k) => `#${k}`);
    const fallbackReply = `${hook}\n\nBuilt cleanly from "${clampText(prompt, 72)}" — ship multi-platform without switching tools.\n${(tags.length ? tags : ['#rexora', '#creatorops']).slice(0, 4).join(' ')}`;

    return {
      reply: fallbackReply,
      model: 'rexora-local-fallback',
      provenance: 'free_agent_fallback',
      latencyMs: Date.now() - started,
    };
  }

  public async generateAssist(input: AiAssistRequest, accessToken?: string): Promise<AiAssistResponse> {
    const wsRepo = getWorkspaceRepository();
    const settings = wsRepo
      ? await wsRepo.getSettings(input.workspaceId, accessToken).catch((err) => {
          if (err instanceof HttpError) throw err;
          return null;
        })
      : db.workspaceSettings.find((s) => s.workspaceId === input.workspaceId) ?? null;
    const brandVoice = settings?.brandVoice || 'Authoritative studio strategist';
    const rawDraft = input.topicOrDraft.trim();
    const keywords = extractKeywords(rawDraft);
    const suggestedTags = (keywords.length > 0 ? keywords : ['rexora', 'contentops', 'launch']).map((k) => `#${k}`);

    if (process.env.NODE_ENV !== 'test' && env.OFM_BASE_URL && env.OFM_API_KEY) {
      try {
        const ofmEndpoint = `${env.OFM_BASE_URL.replace(/\/+$/, '')}/chat/completions`;
        const resp = await fetch(ofmEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.OFM_API_KEY.trim()}`,
          },
          body: JSON.stringify({
            model: 'nvidia/nemotron-3.5-lightning:free',
            messages: [
              {
                role: 'system',
                content: `You are Rexora AI Studio. Brand voice: ${brandVoice}. Return strict JSON: {"hooks":[string,string,string],"suggestedTags":[string],"adaptations":[{"platform":string,"title":string,"content":string}]}. Keep each adaptation concise and respectful of platform limits.`,
              },
              {
                role: 'user',
                content: JSON.stringify({
                  mode: input.mode,
                  tone: input.tone || 'launch',
                  targetPlatforms: input.targetPlatforms,
                  topicOrDraft: clampText(rawDraft, 2500),
                }),
              },
            ],
            max_tokens: 700,
            temperature: 0.6,
            reasoning: { effort: 'none' },
          }),
          signal: AbortSignal.timeout(5000),
        });

        if (resp.ok) {
          const payload = (await resp.json()) as {
            choices?: Array<{ message?: { content?: string | null } }>;
          };
          const rawJson = payload.choices?.[0]?.message?.content?.trim() || '';
          const cleanedJson = rawJson.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
          const parsed = JSON.parse(cleanedJson) as {
            hooks?: string[];
            suggestedTags?: string[];
            adaptations?: Array<{ platform: string; title?: string; content: string }>;
          };
          if (Array.isArray(parsed.adaptations) && parsed.adaptations.length > 0) {
            const tags =
              Array.isArray(parsed.suggestedTags) && parsed.suggestedTags.length > 0
                ? parsed.suggestedTags.slice(0, 6).map((t) => (t.startsWith('#') ? t : `#${t.replace(/\s+/g, '')}`))
                : suggestedTags;
            const adaptations: AiPlatformAdaptation[] = input.targetPlatforms.map((platform) => {
              const caps = PLATFORM_CAPABILITY_MATRIX[platform];
              const match = parsed.adaptations?.find((a) => a.platform === platform);
              const clamped = clampText(sanitizePlainTextOutput(match?.content || rawDraft, caps.maxCaptionLength), caps.maxCaptionLength);
              return {
                platform,
                title: clampText(sanitizePlainTextOutput(match?.title || rawDraft, 88), 88),
                content: clamped,
                hashtags: tags,
                characterLimit: caps.maxCaptionLength,
                estimatedLength: clamped.length,
              };
            });
            return {
              mode: input.mode,
              hooks: (parsed.hooks || []).slice(0, 3).map((h) => sanitizePlainTextOutput(h, 140)).filter(Boolean),
              adaptations,
              suggestedTags: tags,
              brandVoiceApplied: brandVoice,
              provenance: 'llm_live',
            };
          }
        }
      } catch {
        // Fall back to deterministic adaptation if OFM gateway is offline or returns invalid JSON
      }
    }

    const firstSentence = rawDraft.split(/[.!?]/)[0]?.trim() || rawDraft.slice(0, 72);
    const hooks = [
      `Stop shipping flat campaigns: ${clampText(firstSentence, 68)}`,
      `3 operational shifts behind ${clampText(firstSentence, 64)}`,
      `How elite creative teams execute ${clampText(firstSentence, 62)}`,
    ];

    const toneLead: Record<NonNullable<AiAssistRequest['tone']>, string> = {
      executive: 'Strategic Briefing:',
      punchy: 'Ship faster.',
      educational: 'Breakdown:',
      launch: 'Now Live:',
    };
    const prefix = input.tone ? toneLead[input.tone] : toneLead.launch;

    const adaptations: AiPlatformAdaptation[] = input.targetPlatforms.map((platform) => {
      const caps = PLATFORM_CAPABILITY_MATRIX[platform];
      let content = rawDraft;
      if (input.mode === 'tighten_copy') {
        content = `${prefix} ${firstSentence}. ${suggestedTags.slice(0, 3).join(' ')}`;
      } else if (platform === 'youtube') {
        content = `${prefix} ${rawDraft}\n\nChapters:\n00:00 Key Insight\n00:25 Workflow Breakdown\n\n${suggestedTags.join(' ')}`;
      } else if (platform === 'instagram') {
        content = `${hooks[0]}\n\n${rawDraft}\n\nSave this breakdown for your next sprint.\n.\n${suggestedTags.join(' ')}`;
      } else {
        content = `${prefix} ${rawDraft}\n\nDiscuss your team's workflow below. ${suggestedTags.slice(0, 3).join(' ')}`;
      }

      const clamped = clampText(content, caps.maxCaptionLength);
      return {
        platform,
        title: clampText(firstSentence || 'Rexora Campaign Drop', 88),
        content: clamped,
        hashtags: suggestedTags,
        characterLimit: caps.maxCaptionLength,
        estimatedLength: clamped.length,
      };
    });

    return {
      mode: input.mode,
      hooks,
      adaptations,
      suggestedTags,
      brandVoiceApplied: brandVoice,
      provenance: 'sandbox_heuristic',
    };
  }
}

export const aiAssistantService = new AiAssistantService();
