export interface ProblemDetailsPayload {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  code?: string;
  errors?: Record<string, string[]> | Array<{ field: string; message: string }>;
  timestamp?: string;
}

export class HttpError extends Error {
  public readonly status: number;
  public readonly type: string;
  public readonly title: string;
  public readonly code: string;
  public readonly errors?: Record<string, string[]> | Array<{ field: string; message: string }>;

  constructor(params: {
    status: number;
    title: string;
    detail: string;
    type?: string;
    code?: string;
    errors?: Record<string, string[]> | Array<{ field: string; message: string }>;
  }) {
    super(params.detail);
    this.name = 'HttpError';
    this.status = params.status;
    this.title = params.title;
    this.type = params.type || `https://api.rexora.io/errors/${params.status}`;
    this.code = params.code || `ERR_${params.status}`;
    this.errors = params.errors;
  }

  public toProblemDetails(instance?: string): ProblemDetailsPayload {
    return {
      type: this.type,
      title: this.title,
      status: this.status,
      detail: this.message,
      instance: instance || '/api',
      code: this.code,
      errors: this.errors,
      timestamp: new Date().toISOString(),
    };
  }
}

export class BadRequestError extends HttpError {
  constructor(
    detail: string,
    errors?: Record<string, string[]> | Array<{ field: string; message: string }>,
  ) {
    super({
      status: 400,
      title: 'Bad Request',
      detail,
      type: 'https://api.rexora.io/errors/bad-request',
      code: 'BAD_REQUEST',
      errors,
    });
  }
}

export class ValidationError extends HttpError {
  constructor(detail: string, errors: Array<{ field: string; message: string }>) {
    super({
      status: 400,
      title: 'Validation Failed',
      detail,
      type: 'https://api.rexora.io/errors/validation-failed',
      code: 'VALIDATION_FAILED',
      errors,
    });
  }
}

export class UnauthorizedError extends HttpError {
  constructor(detail = 'Authentication credentials are required or invalid') {
    super({
      status: 401,
      title: 'Unauthorized',
      detail,
      type: 'https://api.rexora.io/errors/unauthorized',
      code: 'UNAUTHORIZED',
    });
  }
}

export class ForbiddenError extends HttpError {
  constructor(detail = 'You do not have permission to access this resource') {
    super({
      status: 403,
      title: 'Forbidden',
      detail,
      type: 'https://api.rexora.io/errors/forbidden',
      code: 'FORBIDDEN',
    });
  }
}

export class NotFoundError extends HttpError {
  constructor(detail = 'The requested resource was not found') {
    super({
      status: 404,
      title: 'Not Found',
      detail,
      type: 'https://api.rexora.io/errors/not-found',
      code: 'NOT_FOUND',
    });
  }
}

export class ConflictError extends HttpError {
  constructor(detail = 'The requested operation conflicts with existing resource state') {
    super({
      status: 409,
      title: 'Conflict',
      detail,
      type: 'https://api.rexora.io/errors/conflict',
      code: 'CONFLICT',
    });
  }
}

export class InternalServerError extends HttpError {
  constructor(detail = 'An unexpected internal error occurred') {
    super({
      status: 500,
      title: 'Internal Server Error',
      detail,
      type: 'https://api.rexora.io/errors/internal-server-error',
      code: 'INTERNAL_SERVER_ERROR',
    });
  }
}

export class ServiceUnavailableError extends HttpError {
  constructor(detail = 'Service configuration is incomplete or temporarily unavailable') {
    super({
      status: 503,
      title: 'Service Unavailable',
      detail,
      type: 'https://api.rexora.io/errors/service-unavailable',
      code: 'SERVICE_UNAVAILABLE',
    });
  }
}
