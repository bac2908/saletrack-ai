export function badRequest(message: string) {
  const error = new Error(message) as Error & { statusCode: number };
  error.statusCode = 400;
  return error;
}

export function unauthorized(message = 'Authentication required') {
  const error = new Error(message) as Error & { statusCode: number };
  error.statusCode = 401;
  return error;
}

export function forbidden(message = 'You do not have permission to perform this action') {
  const error = new Error(message) as Error & { statusCode: number };
  error.statusCode = 403;
  return error;
}

export function notFound(message: string) {
  const error = new Error(message) as Error & { statusCode: number };
  error.statusCode = 404;
  return error;
}
