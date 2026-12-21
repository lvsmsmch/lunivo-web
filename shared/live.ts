export type Person = {
  id: string;
  name: string;
  category: string;
  description: string;
  picture: string;
  scene: string;
};
export type Conversation = { id: string; person: Person; updated: string };
export type LiveMessage = {
  id: string;
  chatId: string;
  text: string;
  isFromUser: boolean;
  isCompleted: boolean;
  isFailedCompleting: boolean;
  isImage?: boolean;
};
export type HistoryPage = {
  messages: LiveMessage[];
  nextCursor?: string | null;
};
export type Directory = { items: Person[]; nextCursor?: string | null };
export type Quota = { remaining: number; resetsAt: string };
export type Profile = {
  guest: boolean;
  quota?: Quota;
  username: string;
  subscriber: boolean;
  canChat: boolean;
};
export type Site = { enabled: boolean; guests?: boolean; profile?: Profile };
export type EventText = {
  chunk: string;
  isComplete: boolean;
  isFailed: boolean;
};
export async function* lines(source: ReadableStream<Uint8Array>) {
  const reader = source.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      pending += decoder.decode(value, { stream: true });
      const rows = pending.split("\n");
      pending = rows.pop()!;
      for (const row of rows) if (row.trim()) yield row.trim();
      if (pending.length > 4_000_000) throw Error("Oversized event");
    }
    pending += decoder.decode();
    if (pending.trim()) yield pending.trim();
  } finally {
    await reader.cancel().catch(() => {});
  }
}
