import type { TrackedEvent } from "@/game-engine/events";

/**
 * Contract for pushing locally queued data to a backend. The MVP ships with
 * the no-op adapter: everything stays on the device. A Supabase adapter will
 * implement this with batched inserts keyed by event id (idempotent retries),
 * with family/child ownership enforced by RLS on the server — never trusted
 * from the client.
 */
export interface SyncAdapter {
  readonly name: string;
  /** Returns ids of events that were stored successfully. */
  pushEvents(batch: TrackedEvent[]): Promise<string[]>;
}

export const localOnlyAdapter: SyncAdapter = {
  name: "local-only",
  async pushEvents() {
    return [];
  },
};
