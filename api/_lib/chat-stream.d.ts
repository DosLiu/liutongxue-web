export function readEventData(body: ReadableStream<Uint8Array> | null): AsyncGenerator<string>;
export function getReasoningEffort(model: string, configured?: string): string | undefined;
export function readModelReply(response: Response, onDelta?: (text: string) => Promise<void>): Promise<string | undefined>;
