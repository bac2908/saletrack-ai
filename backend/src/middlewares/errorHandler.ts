import type { ErrorRequestHandler } from 'express';
import { env } from '../config/env.js';

interface HttpError extends Error {
  code?: string;
  status?: number;
  statusCode?: number;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const httpError = error as HttpError;
  const prismaStatus = httpError.code === 'P2002' ? 409 : httpError.code === 'P2025' ? 404 : undefined;
  const statusCode = Number(prismaStatus ?? httpError.statusCode ?? httpError.status ?? 500);
  const message =
    httpError.code === 'P2002'
      ? 'A record with the same unique value already exists'
      : statusCode >= 500 && env.NODE_ENV === 'production'
        ? 'Internal server error'
        : (httpError.message ?? 'Internal server error');

  if (statusCode >= 500 && env.NODE_ENV !== 'test') {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};
