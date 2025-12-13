export class HttpError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function badRequest(code: string, message: string) {
  return new HttpError(400, code, message);
}

export function unauthorized(code = 'UNAUTHORIZED', message = 'Unauthorized') {
  return new HttpError(401, code, message);
}

export function forbidden(code = 'FORBIDDEN', message = 'Forbidden') {
  return new HttpError(403, code, message);
}
