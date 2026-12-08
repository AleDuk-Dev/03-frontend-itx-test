import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { HttpError, NetworkError, requestJson } from './http';

const URL = 'https://example.test/thing';

describe('requestJson', () => {
  it('returns parsed JSON and sends JSON bodies', async () => {
    let received: unknown;
    server.use(
      http.post(URL, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json({ count: 1 });
      }),
    );
    await expect(requestJson(URL, { method: 'POST', body: { id: 'a' } })).resolves.toEqual({
      count: 1,
    });
    expect(received).toEqual({ id: 'a' });
  });

  it('retries GET requests on server errors', async () => {
    const handler = vi
      .fn()
      .mockReturnValueOnce(new HttpResponse(null, { status: 503 }))
      .mockReturnValueOnce(HttpResponse.json([1]));
    server.use(http.get(URL, () => handler() as Response));
    await expect(requestJson(URL, { retryDelaysMs: [0, 0] })).resolves.toEqual([1]);
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('gives up after the configured retries with an HttpError', async () => {
    let calls = 0;
    server.use(
      http.get(URL, () => {
        calls += 1;
        return HttpResponse.json({ message: 'boom' }, { status: 500 });
      }),
    );
    const error = await requestJson(URL, { retryDelaysMs: [0, 0] }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).body).toEqual({ message: 'boom' });
    expect(calls).toBe(3);
  });

  it('never retries a POST', async () => {
    let calls = 0;
    server.use(
      http.post(URL, () => {
        calls += 1;
        return new HttpResponse(null, { status: 500 });
      }),
    );
    await expect(requestJson(URL, { method: 'POST', body: {} })).rejects.toBeInstanceOf(HttpError);
    expect(calls).toBe(1);
  });

  it('does not retry client errors', async () => {
    let calls = 0;
    server.use(
      http.get(URL, () => {
        calls += 1;
        return new HttpResponse(null, { status: 400 });
      }),
    );
    await expect(requestJson(URL, { retryDelaysMs: [0, 0] })).rejects.toBeInstanceOf(HttpError);
    expect(calls).toBe(1);
  });

  it('turns network failures and timeouts into NetworkError', async () => {
    server.use(http.get(URL, () => HttpResponse.error()));
    await expect(requestJson(URL, { retryDelaysMs: [] })).rejects.toBeInstanceOf(NetworkError);

    server.use(http.get(URL, () => new Promise<Response>(() => {})));
    await expect(requestJson(URL, { retryDelaysMs: [], timeoutMs: 20 })).rejects.toThrow(
      /timed out/,
    );
  });
});
