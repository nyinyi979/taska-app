export const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ??
  "http://127.0.0.1:7000";
const TOKEN_KEY = "taska-access-token";

export const authToken = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

type Envelope<T> = { statusCode: number; message: string; data: T };

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = authToken.get();
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { "x-access-token": token } : {}),
      ...init.headers,
    },
  });
  const payload = (await response.json().catch(() => ({}))) as {
    message?: string;
  };
  if (!response.ok) {
    if (response.status === 401) authToken.clear();
    throw new ApiError(
      response.status,
      payload.message ?? "The request failed.",
    );
  }
  return (payload as Envelope<T>).data;
}

export async function apiEventStream(
  path: string,
  signal: AbortSignal,
  onEvent: (event: string, data: unknown) => void,
) {
  const token = authToken.get();
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      Accept: "text/event-stream",
      ...(token ? { "x-access-token": token } : {}),
    },
    signal,
  });
  if (!response.ok || !response.body) {
    if (response.status === 401) authToken.clear();
    throw new ApiError(response.status, "The live notification stream failed.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (!signal.aborted) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
    const messages = buffer.split("\n\n");
    buffer = messages.pop() ?? "";
    for (const message of messages) {
      let event = "message";
      const data: string[] = [];
      for (const line of message.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
      }
      if (data.length) onEvent(event, JSON.parse(data.join("\n")));
    }
  }
}
