import { apiGet, apiPut } from "./apiClient";

// Node has AbortSignal.timeout and React Native does not. Take it away, or these
// tests would pass on a client that cannot send anything from a phone.
const signals = AbortSignal as unknown as { timeout: unknown };
const nodeTimeout = signals.timeout;
const realFetch = globalThis.fetch;
const send = jest.fn();

beforeEach(() => {
  signals.timeout = undefined;
  globalThis.fetch = send;
  send.mockReset();
});

afterEach(() => {
  signals.timeout = nodeTimeout;
  globalThis.fetch = realFetch;
  jest.useRealTimers();
});

describe("apiClient", () => {
  it("reads and writes without AbortSignal.timeout", async () => {
    jest.useFakeTimers();
    send.mockResolvedValue({ ok: true, status: 200, json: async () => ({ data: 7 }) });

    await expect(apiGet("/weather/bundle", { lat: 1 })).resolves.toBe(7);
    await expect(apiPut("/installations/a", { theme: "dark" })).resolves.toBe(7);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("gives up on a request that gets no answer for 15 seconds", async () => {
    jest.useFakeTimers();
    send.mockImplementation((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener("abort", () => reject(new Error("gave up")));
    }));

    const outcome = jest.fn();
    const request = apiGet("/weather/bundle").catch(outcome);
    await jest.advanceTimersByTimeAsync(14_999);
    expect(outcome).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    await request;
    expect(outcome).toHaveBeenCalledWith(new Error("gave up"));
  });
});
