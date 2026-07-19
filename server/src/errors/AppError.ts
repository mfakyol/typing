// Single error model: status + machine-readable code + client-safe message.
// Controllers/services throw this; the central error handler formats the response.
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }

  static badRequest(message: string, code = "BAD_REQUEST"): AppError {
    return new AppError(400, code, message);
  }

  static notFound(message = "Not found", code = "NOT_FOUND"): AppError {
    return new AppError(404, code, message);
  }
}
