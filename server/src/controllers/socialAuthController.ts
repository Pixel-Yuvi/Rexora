import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { socialAccountService } from '../services/socialAccountService.js';
import {
  ALL_SOCIAL_PLATFORMS,
  SocialPlatform,
} from '../integrations/core/providerInterface.js';
import { BadRequestError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export const connectQuerySchema = z.object({
  redirectUri: z.string().url().default('http://localhost:5173/auth/callback'),
});

export const callbackQuerySchema = z.object({
  code: z.string().min(1, 'Authorization code is required'),
  state: z.string().min(1, 'OAuth state is required'),
});

export class SocialAuthController {
  public listPlatforms(_req: Request, res: Response, next: NextFunction): void {
    try {
      const platforms = socialAccountService.listPlatformStatus();
      res.status(200).json({ data: platforms });
    } catch (err) {
      next(err);
    }
  }

  public async connect(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const platform = req.params.platform as SocialPlatform;
      if (!ALL_SOCIAL_PLATFORMS.includes(platform)) {
        throw new BadRequestError(
          `Unsupported platform: ${platform}. Allowed: ${ALL_SOCIAL_PLATFORMS.join(', ')}`,
        );
      }

      const { redirectUri } = connectQuerySchema.parse(req.query);
      const workspaceId = getWorkspaceId(req);

      const result = socialAccountService.initiateOAuth({
        workspaceId,
        platform,
        redirectUri,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  public async callback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { code, state } = callbackQuerySchema.parse(req.query);
      const expectedPlatform = req.params.platform as SocialPlatform | undefined;
      const account = await socialAccountService.completeOAuthCallback({
        code,
        state,
        expectedPlatform,
      });

      res.status(200).json({
        message: 'Social account connected successfully',
        account: {
          id: account.id,
          platform: account.platform,
          accountName: account.accountName,
          platformAccountId: account.platformAccountId,
          avatarUrl: account.avatarUrl,
          accountType: account.accountType,
          status: account.status,
          tokenExpiresAt: account.tokenExpiresAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  public async listAccounts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workspaceId = getWorkspaceId(req);
      const accounts = await socialAccountService.listAccounts(workspaceId, req.accessToken);

      const sanitized = accounts.map((a) => ({
        id: a.id,
        platform: a.platform,
        accountName: a.accountName,
        platformAccountId: a.platformAccountId,
        avatarUrl: a.avatarUrl,
        accountType: a.accountType,
        status: a.status,
        tokenExpiresAt: a.tokenExpiresAt,
        metadata: a.metadata,
        createdAt: a.createdAt,
      }));

      res.json({ data: sanitized });
    } catch (err) {
      next(err);
    }
  }

  public async disconnect(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workspaceId = getWorkspaceId(req);
      const { id } = req.params;

      await socialAccountService.disconnectAccount(workspaceId, id, req.accessToken);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }

  public async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workspaceId = getWorkspaceId(req);
      const { id } = req.params;
      await socialAccountService.refreshAccountToken(id, workspaceId, req.accessToken);

      res.json({ message: 'Token refreshed successfully' });
    } catch (err) {
      next(err);
    }
  }
}

export const socialAuthController = new SocialAuthController();
