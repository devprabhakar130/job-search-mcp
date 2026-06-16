import "dotenv/config";
import { z } from "zod";
import { ConfigurationError } from "../errors/configuration-error.js";

const booleanFromString = z
  .string()
  .optional()
  .default("false")
  .transform((value) => value.toLowerCase() === "true");

const integerFromString = (defaultValue: number, min: number, max?: number) =>
  z
    .string()
    .optional()
    .default(String(defaultValue))
    .transform((value, ctx) => {
      const parsed = Number.parseInt(value, 10);
      if (Number.isNaN(parsed)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Expected integer" });
        return z.NEVER;
      }
      return parsed;
    })
    .pipe(max === undefined ? z.number().int().min(min) : z.number().int().min(min).max(max));

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  LOG_LEVEL: z.string().default("info"),
  PROVIDER_TIMEOUT_MS: integerFromString(8000, 1000),
  MAX_RESULTS_PER_PROVIDER: integerFromString(25, 1, 100),
  MAX_RETURNED_JOBS: integerFromString(20, 1, 20),
  STALE_JOB_MAX_AGE_DAYS: integerFromString(45, 1),
  ENABLE_ADZUNA: booleanFromString,
  ADZUNA_COUNTRY: z.string().default("us"),
  ADZUNA_APP_ID: z.string().optional().default(""),
  ADZUNA_APP_KEY: z.string().optional().default(""),
  ENABLE_JSEARCH: booleanFromString,
  JSEARCH_API_KEY: z.string().optional().default("")
});

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  logLevel: string;
  providerTimeoutMs: number;
  maxResultsPerProvider: number;
  maxReturnedJobs: number;
  staleJobMaxAgeDays: number;
  providers: {
    adzuna: {
      enabled: boolean;
      country: string;
      appId: string;
      appKey: string;
    };
    jsearch: {
      enabled: boolean;
      apiKey: string;
    };
  };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    throw new ConfigurationError(parsed.error.message);
  }

  const value = parsed.data;

  if (value.ENABLE_ADZUNA && (!value.ADZUNA_APP_ID || !value.ADZUNA_APP_KEY)) {
    throw new ConfigurationError("Adzuna is enabled but ADZUNA_APP_ID or ADZUNA_APP_KEY is missing");
  }

  if (value.ENABLE_JSEARCH && !value.JSEARCH_API_KEY) {
    throw new ConfigurationError("JSearch is enabled but JSEARCH_API_KEY is missing");
  }

  return {
    nodeEnv: value.NODE_ENV,
    logLevel: value.LOG_LEVEL,
    providerTimeoutMs: value.PROVIDER_TIMEOUT_MS,
    maxResultsPerProvider: value.MAX_RESULTS_PER_PROVIDER,
    maxReturnedJobs: value.MAX_RETURNED_JOBS,
    staleJobMaxAgeDays: value.STALE_JOB_MAX_AGE_DAYS,
    providers: {
      adzuna: {
        enabled: value.ENABLE_ADZUNA,
        country: value.ADZUNA_COUNTRY,
        appId: value.ADZUNA_APP_ID,
        appKey: value.ADZUNA_APP_KEY
      },
      jsearch: {
        enabled: value.ENABLE_JSEARCH,
        apiKey: value.JSEARCH_API_KEY
      }
    }
  };
}
