import { describe, expect, it } from "vitest";
import { ConfigurationError } from "../src/errors/configuration-error.js";
import { loadConfig } from "../src/config/config.js";

describe("loadConfig", () => {
  it("loads defaults", () => {
    const config = loadConfig({});

    expect(config.maxReturnedJobs).toBe(20);
    expect(config.providers.adzuna.enabled).toBe(false);
  });

  it("requires credentials for enabled providers", () => {
    expect(() => loadConfig({ ENABLE_JSEARCH: "true" })).toThrow(ConfigurationError);
  });
});
