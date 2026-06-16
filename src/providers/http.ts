import { ProviderError } from "../errors/provider-error.js";

export async function fetchJson(
  provider: string,
  url: URL,
  timeoutMs: number,
  headers?: HeadersInit
): Promise<unknown> {
  let response: Response;
  try {
    const init: RequestInit =
      headers === undefined
        ? { signal: AbortSignal.timeout(timeoutMs) }
        : { headers, signal: AbortSignal.timeout(timeoutMs) };

    response = await fetch(url, {
      ...init
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Network request failed";
    throw new ProviderError(provider, message);
  }

  if (!response.ok) {
    throw new ProviderError(provider, `Provider returned HTTP ${response.status}`, response.status);
  }

  return response.json() as Promise<unknown>;
}
