/**
 * @module utils/http
 * Route'larda tekrarlanan doğrulama ve hata yakalama kodu.
 */

import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { z } from 'zod';
import { logger } from './logger';

/** Kullanıcıya gösterilecek, beklenen hata. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Handler'daki HttpError'ı yanıta çevirir; beklenmeyen hatayı loglayıp 500 döner. */
export function asyncHandler(
  fn: (req: Request, res: Response) => Promise<void>,
): RequestHandler {
  return (req: Request, res: Response, _next: NextFunction) => {
    fn(req, res).catch((err: unknown) => {
      if (err instanceof HttpError) {
        res.status(err.status).json({ success: false, error: err.message });
        return;
      }
      logger.error(`${req.method} ${req.baseUrl}${req.path} failed`, err);
      res.status(500).json({ success: false, error: 'Beklenmeyen bir hata oluştu.' });
    });
  };
}

/** Gövdeyi doğrular; geçersizse 400 fırlatır. */
export function parseBody<T extends z.ZodTypeAny>(schema: T, req: Request): z.output<T> {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    throw new HttpError(400, parsed.error.issues.map((i) => i.message).join(', '));
  }
  return parsed.data;
}

const PAGE = 1000;

/** Supabase tek sorguda en fazla 1000 satır döner; tüm sayfaları toplar. */
export async function fetchAll<T>(
  query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await query(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return rows;
  }
}
