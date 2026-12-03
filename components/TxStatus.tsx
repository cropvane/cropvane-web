"use client";

import { errorMessage } from "@/lib/errors";
import type { TxState } from "@/lib/use-tx";
import messages from "@/messages/en.json";

/** The four visible stages of a write, or its failure in plain words. */
export function TxStatus({ state, done }: { state: TxState; done?: string }) {
  if (state.status === "idle") return null;
  if (state.status === "failed") {
    return (
      <p role="alert" className="rounded-[6px] border border-danger p-3 text-danger">
        <span className="font-bold">{messages.tx.failed}</span> {errorMessage(state.error)}
      </p>
    );
  }
  if (state.status === "done") {
    return (
      <p role="status" className="rounded-[6px] border border-crop p-3">
        <span className="font-bold text-crop">{done ?? messages.tx.confirmed}</span>{" "}
        {state.hash.startsWith("mock") ? null : (
          <a
            className="text-rain underline underline-offset-4"
            href={`https://stellar.expert/explorer/testnet/tx/${state.hash}`}
            target="_blank"
            rel="noreferrer"
          >
            {messages.tx.viewTx}
          </a>
        )}
      </p>
    );
  }
  return (
    <p role="status" aria-live="polite" className="rounded-[6px] border border-line p-3">
      {messages.tx[state.stage]}
    </p>
  );
}
