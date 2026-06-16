import { AppError } from "./app-error.js";

export class ProviderError extends AppError {
  public constructor(
    public readonly provider: string,
    message: string,
    public readonly statusCode?: number
  ) {
    super(message, "PROVIDER_ERROR");
  }
}
