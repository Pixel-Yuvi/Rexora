import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { db } from '../database/repository.js';
import {
  InMemoryCreativeProjectTestRepository,
  InMemoryMediaTestRepository,
  setRepositoryOverrides,
} from '../database/persistentRepositories.js';
import { supabaseStorage } from '../integrations/supabase.js';

describe('Phase E: Creative Studio Persistence, Audio/WebM Media Support & AI Creative Assist', () => {
  const app = createApp();
  const workspaceA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const workspaceB = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

  const makeToken = (userId: string, email: string) =>
    jwt.sign({ sub: userId, email }, env.SUPABASE_JWT_SECRET);

  const ownerAToken = makeToken('11111111-1111-1111-1111-111111111111', 'owner@example.com');
  const editorAToken = makeToken('33333333-3333-3333-3333-333333333333', 'marcus@rexora.io');
  const viewerAToken = makeToken('44444444-4444-4444-4444-444444444444', 'priya@rexora.io');
  const ownerBToken = makeToken('22222222-2222-2222-2222-222222222222', 'elena@rexora.io');

  afterEach(() => {
    setRepositoryOverrides(null);
    db.creativeProjects = [];
    jest.restoreAllMocks();
  });

  describe('1. Audio & WebM Media Vault Validation', () => {
    it('accepts WAV, WebM Opus, MP3 audio and WebM video uploads while rejecting unsupported MIME types', async () => {
      expect(supabaseStorage.validateFileParams('audio/wav', 4096)).toBe('audio');
      expect(supabaseStorage.validateFileParams('audio/webm;codecs=opus', 4096)).toBe('audio');
      expect(supabaseStorage.validateFileParams('audio/mpeg', 4096)).toBe('audio');
      expect(supabaseStorage.validateFileParams('video/webm', 8192)).toBe('video');

      expect(() => supabaseStorage.validateFileParams('application/x-msdownload', 1024)).toThrow(
        /Unsupported media type/i,
      );
      expect(() => supabaseStorage.validateFileParams('audio/wav', 101 * 1024 * 1024)).toThrow(
        /exceeds limit/i,
      );

      const mediaRepo = new InMemoryMediaTestRepository();
      setRepositoryOverrides({ mediaRepo });

      const urlRes = await request(app)
        .post('/api/v1/media/upload-url')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          fileName: 'voiceover-take-1.wav',
          mimeType: 'audio/wav',
          fileSizeBytes: 64_000,
        });

      expect(urlRes.status).toBe(200);
      const urlPayload = urlRes.body.data || urlRes.body;

      const confirmRes = await request(app)
        .post('/api/v1/media/confirm')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          storagePath: urlPayload.storagePath,
          fileName: 'voiceover-take-1.wav',
          mimeType: 'audio/wav',
          fileSizeBytes: 64_000,
        });

      expect(confirmRes.status).toBe(201);
      expect(confirmRes.body.data.mediaType).toBe('audio');
    });
  });

  describe('2. Creative Projects Workspace Persistence & RBAC', () => {
    it('allows editors to save/list/delete workspace creative projects and isolates foreign workspaces', async () => {
      const creativeProjectRepo = new InMemoryCreativeProjectTestRepository();
      setRepositoryOverrides({ creativeProjectRepo });

      // Viewer cannot save project (403)
      const viewerSave = await request(app)
        .post('/api/v1/creative/projects')
        .set('Authorization', `Bearer ${viewerAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          title: 'Viewer Attempt',
          mode: 'voice',
          projectState: { sampleRate: 48000 },
        });
      expect(viewerSave.status).toBe(403);

      // Editor saves project
      const saveRes = await request(app)
        .post('/api/v1/creative/projects')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          title: 'Podcast Ep 12 Voice Master',
          mode: 'voice',
          projectState: { presetId: 'podcast_voice', trimStartSec: 0.5 },
        });
      expect(saveRes.status).toBe(200);
      const projectId = saveRes.body.data.id as string;
      expect(saveRes.body.data.mode).toBe('voice');

      // Listed in workspaceA, hidden from workspaceB
      const listA = await request(app)
        .get('/api/v1/creative/projects')
        .set('Authorization', `Bearer ${viewerAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(listA.status).toBe(200);
      expect(listA.body.data.some((p: { id: string }) => p.id === projectId)).toBe(true);

      const listB = await request(app)
        .get('/api/v1/creative/projects')
        .set('Authorization', `Bearer ${ownerBToken}`)
        .set('X-Workspace-ID', workspaceB);
      expect(listB.status).toBe(200);
      expect(listB.body.data.some((p: { id: string }) => p.id === projectId)).toBe(false);

      // Foreign owner cannot delete workspaceA's project (403: header mismatches owning workspace)
      const delB = await request(app)
        .delete(`/api/v1/creative/projects/${projectId}`)
        .set('Authorization', `Bearer ${ownerBToken}`)
        .set('X-Workspace-ID', workspaceB);
      expect(delB.status).toBe(403);

      // Owner saves project; non-author editor cannot delete it (403)
      const ownerSave = await request(app)
        .post('/api/v1/creative/projects')
        .set('Authorization', `Bearer ${ownerAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          title: 'Owner Protected Timeline',
          mode: 'clipper',
          projectState: { trimStartSec: 0 },
        });
      expect(ownerSave.status).toBe(200);
      const ownerProjId = ownerSave.body.data.id as string;

      const editorDelOwnerProj = await request(app)
        .delete(`/api/v1/creative/projects/${ownerProjId}`)
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(editorDelOwnerProj.status).toBe(403);

      const delA = await request(app)
        .delete(`/api/v1/creative/projects/${projectId}`)
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(delA.status).toBe(204);
    });
  });

  describe('3. AI Creative Assist Provider Guardrails', () => {
    it('executes free local creative tasks and rejects unconfigured Beichen opt-in without silent fallback', async () => {
      const viewerRes = await request(app)
        .post('/api/v1/ai/creative-assist')
        .set('Authorization', `Bearer ${viewerAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          task: 'voiceover_script',
          sourceText: 'Launch the Sovereign Creative Studio locally.',
        });
      expect(viewerRes.status).toBe(403);

      const freeRes = await request(app)
        .post('/api/v1/ai/creative-assist')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          task: 'cleanup_suggestions',
          sourceText:
            'Um welcome to the studio uh we build local video workflows you know cleanly.',
          provider: 'free',
        });
      expect(freeRes.status).toBe(200);
      expect(freeRes.body.data.providerUsed).toBe('deterministic_local');
      expect(freeRes.body.data.outputText).not.toMatch(/\bum\b/i);

      // Editor cannot invoke paid Beichen opt-in (403); Owner gets explicit 400 when unconfigured
      const editorBeichen = await request(app)
        .post('/api/v1/ai/creative-assist')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          task: 'chapter_markers',
          sourceText: 'Intro. Timeline editing. Exporting MP4.',
          provider: 'beichen',
        });
      expect(editorBeichen.status).toBe(403);

      const origBeichen = env.BEICHEN_API_KEY;
      (env as { BEICHEN_API_KEY?: string }).BEICHEN_API_KEY = '';
      try {
        const beichenRes = await request(app)
          .post('/api/v1/ai/creative-assist')
          .set('Authorization', `Bearer ${ownerAToken}`)
          .set('X-Workspace-ID', workspaceA)
          .send({
            task: 'chapter_markers',
            sourceText: 'Intro. Timeline editing. Exporting MP4.',
            provider: 'beichen',
          });
        expect(beichenRes.status).toBe(400);
      } finally {
        (env as { BEICHEN_API_KEY?: string }).BEICHEN_API_KEY = origBeichen;
      }
    });
  });
});
