import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request & { requestId?: string }, res: Response, next: NextFunction) {
    const header = req.headers['x-request-id'];
    const id = typeof header === 'string' && header.trim() ? header : (globalThis.crypto && (globalThis.crypto as any).randomUUID ? (globalThis.crypto as any).randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
    req.requestId = id;
    res.setHeader('X-Request-Id', id as string);
    next();
  }
}
