import { Router, Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/rbacGuard.js';
import { handleRexoraMcpRequest } from '../mcp/rexoraMcpHandler.js';
import { ForbiddenError } from '../utils/problemDetails.js';

export const mcpRoutes = Router();

mcpRoutes.post(
  '/',
  authMiddleware,
  requireRole(['owner', 'admin', 'editor', 'analyst', 'viewer']),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user || !req.workspace) {
        throw new ForbiddenError(
          'Authenticated workspace context is required for Rexora Product MCP.',
        );
      }

      const rpcResponse = await handleRexoraMcpRequest(req.body, {
        workspaceId: req.workspace.workspaceId,
        userId: req.user.id,
        role: req.workspace.role,
        accessToken: req.accessToken,
      });

      res.status(200).json(rpcResponse);
    } catch (err) {
      next(err);
    }
  },
);
