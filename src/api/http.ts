export class HttpError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(`Request failed with status ${status}`);
    this.name = 'HttpError';
    this.status = status;
    this.body = body;
  }
}

/** The request never got a response: offline, DNS, CORS or timeout. */
export class NetworkError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'NetworkError';
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  /** Render free instances can take ~45 s to wake up. */
  timeoutMs?: number;
  /** Delay before each retry; its length is the number of retries. */
  retryDelaysMs?: readonly number[];
  shouldRetry?: (error: unknown) => boolean;
}

const DEFAULT_TIMEOUT_MS = 60_000;
const DEFAULT_RETRY_DELAYS_MS = [500, 1500] as const;

export function isTransientError(error: unknown): boolean {
  return error instanceof NetworkError || (error instanceof HttpError && error.status >= 500);
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === '') return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function requestOnce(url: string, options: RequestOptions): Promise<unknown> {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });
  } catch (cause) {
    const message = controller.signal.aborted
      ? `Request timed out after ${timeoutMs} ms`
      : 'Network request failed';
    throw new NetworkError(message, { cause });
  } finally {
    clearTimeout(timer);
  }

  const body = await readBody(response);
  if (!response.ok) throw new HttpError(response.status, body);
  return body;
}

/**
 * Fetches JSON with a timeout. GET requests retry transient failures by default;
 * other methods never retry, so a POST is never sent twice by this layer.
 */
export async function requestJson(url: string, options: RequestOptions = {}): Promise<unknown> {
  const isGet = (options.method ?? 'GET') === 'GET';
  const delays = isGet ? (options.retryDelaysMs ?? DEFAULT_RETRY_DELAYS_MS) : [];
  const shouldRetry = options.shouldRetry ?? isTransientError;

  for (let attempt = 0; ; attempt += 1) {
    try {
      return await requestOnce(url, options);
    } catch (error) {
      const delay = delays[attempt];
      if (delay === undefined || !shouldRetry(error)) throw error;
      await wait(delay);
    }
  }
}
