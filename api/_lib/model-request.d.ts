export function parseConnectTimeout(value?: string): number;
export function fetchModel(url: string, init: RequestInit): Promise<Response>;
export function logModelFailure(stage: string, started: number, details?: {
  error?: unknown; status?: number; attempt?: number; retry?: boolean;
}): void;
export function requestModelReply(url: string, options: {
  apiKey: string;
  payload: Record<string, unknown>;
  signal: AbortSignal;
  onDelta?: (text: string) => Promise<void>;
}): Promise<{ ok: true; reply?: string } | { ok: false }>;
