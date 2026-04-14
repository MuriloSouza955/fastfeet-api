export class HttpError extends Error {
  readonly name = "HttpError";

  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
  }
}
