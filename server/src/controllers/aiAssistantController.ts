import { Request, Response, NextFunction } from 'express';
import { aiAssistantService } from '../services/aiAssistantService.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export async function generateAiAssist(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const { mode, topicOrDraft, targetPlatforms, tone } = req.body;
    const result = await aiAssistantService.generateAssist(
      {
        workspaceId,
        mode,
        topicOrDraft,
        targetPlatforms,
        tone,
      },
      req.accessToken,
    );
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function generateFreeAgentReply(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { prompt, tone, contextCaption } = req.body;
    const result = await aiAssistantService.generateFreeAgentDraft({
      prompt,
      tone,
      contextCaption,
    });
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function generateCreativeAssist(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const workspaceId = getWorkspaceId(req);
    const { task, sourceText, targetLanguage, durationSeconds, provider, model } = req.body;
    const result = await aiAssistantService.generateCreativeAssist(
      {
        workspaceId,
        task,
        sourceText,
        targetLanguage,
        durationSeconds,
        provider,
        model,
        actorRole: req.workspace?.role,
      },
      req.accessToken,
    );
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}
