export class AppError extends Error {
  public constructor(
    message: string,
    public readonly code: string,
    public readonly isOperational = true
  ) {
    super(message);
    this.name = new.target.name;
  }
}
