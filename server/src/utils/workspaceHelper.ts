import { Request } from 'express';
import { UnauthorizedError } from './problemDetails.js';
import { WorkspaceRole } from '../types/auth.js';

export function getWorkspaceId(req: Request): string {
  const wsId = req.workspace?.workspaceId || (req.headers['x-workspace-id'] as string);
  if (!wsId) {
    throw new UnauthorizedError('Workspace context missing from request');
  }
  return wsId;
}

export function getWorkspaceRole(req: Request): WorkspaceRole {
  return req.workspace?.role || 'viewer';
}
