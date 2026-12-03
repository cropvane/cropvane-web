import { errorMessage } from "@/lib/errors";
import type { Load } from "@/lib/use-load";
import messages from "@/messages/en.json";

/** What to show while a read is loading or after it failed; null once it is ready. */
export function LoadState({ state, onRetry }: { state: Load<unknown>; onRetry: () => void }) {
  if (state.status === "loading") {
    return (
      <p role="status" className="text-soil-muted">
        {messages.common.loading}
      </p>
    );
  }
  if (state.status === "failed") {
    return (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p className="text-danger">
          {messages.common.loadFailed} {errorMessage(state.error)}
        </p>
        <button type="button" className="min-h-11 rounded-[6px] border border-line px-4 font-bold" onClick={onRetry}>
          {messages.common.retry}
        </button>
      </div>
    );
  }
  return null;
}
