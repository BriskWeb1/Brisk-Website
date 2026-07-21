import { type Request, type Response, type NextFunction, type RequestHandler } from "express";

/**
 * Wraps an async Express route handler so that any rejected promise is forwarded
 * to next(err), where it will be caught by the global error middleware.
 * Without this, async errors become unhandled promise rejections and the
 * request hangs until the proxy times out (502).
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
