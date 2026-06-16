import { AppError } from "./app-error.js";

export class ConfigurationError extends AppError {
  public constructor(message: string) {
    super(message, "CONFIGURATION_ERROR");
  }
}
