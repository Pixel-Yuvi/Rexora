import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';

export async function signIn(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;
    const result = await authService.signIn(email, password);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function signUp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, fullName } = req.body;
    const result = await authService.signUp(email, password, fullName);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError('User session expired or unauthenticated');
    }
    const user = await authService.getUserById(req.user.id);
    res.status(200).json({ user: user || req.user });
  } catch (err) {
    next(err);
  }
}
