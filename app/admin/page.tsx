"use client";

import { useId, useState } from "react";
import oracleList from "@/config/oracles.json";
import { LoadState } from "@/components/LoadState";
import { TxStatus } from "@/components/TxStatus";
import { shortAddress } from "@/components/Header";
import { useChain } from "@/lib/chain-context";
import { type Product, productProblems } from "@/lib/cropvane";
import { parseDate, parsePercent, parseRainfall } from "@/lib/format";
import { fill } from "@/lib/text";
import { useLoad } from "@/lib/use-load";
import { useTx } from "@/lib/use-tx";
import { useWallet } from "@/lib/wallet";
import messages from "@/messages/en.json";

const t = messages.admin;
const card = "flex flex-col gap-4 rounded-[10px] border border-line bg-surface p-5";
const submit = "min-h-11 self-start rounded-[6px] bg-rain px-5 font-bold text-on-rain disabled:opacity-50";

type Field = keyof Product;
const FIELDS: { name: Field; type: "text" | "date" | "decimal"; parse: (v: string) => string | number | null }[] = [
  { name: "id", type: "text", parse: (v) => v.trim() || null },
  { name: "region", type: "text", parse: (v) => v.trim() || null },
  { name: "period", type: "decimal", parse: (v) => (/^\d{1,10}$/.test(v.trim()) ? Number(v.trim()) : null) },
  { name: "seasonStart", type: "date", parse: parseDate },
  { name: "seasonEnd", type: "date", parse: parseDate },
  { name: "droughtTriggerMmX10", type: "decimal", parse: parseRainfall },
  { name: "droughtPayoutBps", type: "decimal", parse: parsePercent },
  { name: "floodTriggerMmX10", type: "decimal", parse: parseRainfall },
  { name: "floodPayoutBps", type: "decimal", parse: parsePercent },
  { name: "premiumBps", type: "decimal", parse: parsePercent },
];

function ProductForm({ now }: { now: number }) {
  const chain = useChain();
  const wallet = useWallet();
  const tx = useTx();
  const formId = useId();
  const [values, setValues] = useState<Record<Field, string>>({
    id: "",
    region: "",
    period: "",
    seasonStart: "",
    seasonEnd: "",
    droughtTriggerMmX10: "300",
    droughtPayoutBps: "50",
    floodTriggerMmX10: "900",
    floodPayoutBps: "30",
    premiumBps: "5",
  });
  const [tried, setTried] = useState(false);
  const [created, setCreated] = useState<string | null>(null);

  const parsed = Object.fromEntries(FIELDS.map((f) => [f.name, f.parse(values[f.name])])) as Record<
    Field,
    string | number | null
  >;
  const unparsed = FIELDS.filter((f) => parsed[f.name] === null).map((f) => f.name);
  const product = unparsed.length === 0 ? (parsed as unknown as Product) : null;
  const bad = new Set<Field>([...unparsed, ...(product ? productProblems(product, now) : [])]);

  const create = async () => {
    setTried(true);
    if (!chain || !wallet.signer || !product || bad.size > 0) return;
    const signer = wallet.signer;
    const done = await tx.run((options) => chain.createProduct(signer, product, options));
    if (done !== undefined) setCreated(product.id);
  };

  return (
    <form
      aria-labelledby={`${formId}-title`}
      className={card}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void create();
      }}
    >
      <h2 id={`${formId}-title`} className="text-2xl font-bold">
        {t.productTitle}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => {
          const id = `${formId}-${field.name}`;
          const invalid = tried && bad.has(field.name);
          return (
            <div key={field.name} className="flex flex-col gap-1">
              <label htmlFor={id} className="font-bold">
                {t.fields[field.name]}
              </label>
              <input
                id={id}
                type={field.type === "date" ? "date" : "text"}
                inputMode={field.type === "decimal" ? "decimal" : undefined}
                autoComplete="off"
                className={`min-h-11 rounded-[6px] border bg-field px-3 ${invalid ? "border-danger" : "border-line"}`}
                value={values[field.name]}
                aria-invalid={invalid}
                aria-describedby={`${id}-help`}
                onChange={(event) => {
                  setValues({ ...values, [field.name]: event.target.value });
                  tx.reset();
                }}
              />
              <p id={`${id}-help`} className={`text-sm ${invalid ? "text-danger" : "text-soil-muted"}`}>
                {t.fields[`${field.name}Help`]}
              </p>
            </div>
          );
        })}
      </div>
      {tried && bad.size > 0 ? (
        <p role="alert" className="text-danger">
          {t.fix}
        </p>
      ) : null}
      <button type="submit" className={submit} disabled={tx.busy}>
        {t.createSubmit}
      </button>
      <TxStatus state={tx.state} done={created ? fill(t.created, { id: created }) : undefined} />
    </form>
  );
}

function Oracles() {
  const chain = useChain();
  const wallet = useWallet();
  const tx = useTx();
  const inputId = useId();
  const [address, setAddress] = useState("");
  const { state, reload } = useLoad(
    (c) => Promise.all(oracleList.oracles.map(async (a) => ({ address: a, active: await c.isOracle(a) }))),
    [],
  );
  const valid = /^G[A-Z2-7]{55}$/.test(address.trim());

  const change = async (kind: "add" | "remove", target: string) => {
    if (!chain || !wallet.signer) return;
    const signer = wallet.signer;
    const done = await tx.run((options) =>
      kind === "add" ? chain.addOracle(signer, target, options) : chain.removeOracle(signer, target, options),
    );
    if (done !== undefined) {
      if (kind === "add") setAddress("");
      reload();
    }
  };

  return (
    <section aria-labelledby="oracles-title" className={card}>
      <h2 id="oracles-title" className="text-2xl font-bold">
        {t.oraclesTitle}
      </h2>
      <p className="text-soil-muted">{t.oraclesLead}</p>
      <LoadState state={state} onRetry={reload} />
      {state.status === "ready" ? (
        <ul className="flex flex-col gap-2">
          {state.data.map((oracle) => (
            <li key={oracle.address} className="flex flex-wrap items-center gap-3">
              <span className="font-bold" title={oracle.address}>
                {shortAddress(oracle.address)}
              </span>
              <span className={oracle.active ? "text-crop" : "text-soil-muted"}>
                {oracle.active ? t.active : t.inactive}
              </span>
              {oracle.active ? (
                <button
                  type="button"
                  className="min-h-11 rounded-[6px] border border-line px-3 font-bold"
                  aria-label={fill(t.removeLabel, { address: oracle.address })}
                  disabled={tx.busy}
                  onClick={() => void change("remove", oracle.address)}
                >
                  {t.remove}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) void change("add", address.trim());
        }}
      >
        <h3 className="text-xl font-bold">{t.addTitle}</h3>
        <label htmlFor={inputId} className="font-bold">
          {t.address}
        </label>
        <input
          id={inputId}
          autoComplete="off"
          spellCheck={false}
          className="min-h-11 rounded-[6px] border border-line bg-field px-3 font-mono text-sm"
          value={address}
          aria-invalid={address !== "" && !valid}
          onChange={(event) => {
            setAddress(event.target.value);
            tx.reset();
          }}
        />
        {address !== "" && !valid ? <p className="text-sm text-danger">{t.addressInvalid}</p> : null}
        <button type="submit" className={submit} disabled={!valid || tx.busy}>
          {t.addSubmit}
        </button>
      </form>
      <TxStatus state={tx.state} done={t.oracleDone} />
    </section>
  );
}

export default function AdminPage() {
  const wallet = useWallet();
  const { state, reload } = useLoad(
    async (c) => {
      const [policyAdmin, indexAdmin, now] = await Promise.all([c.policyAdmin(), c.indexAdmin(), c.now()]);
      return { policyAdmin, indexAdmin, now };
    },
    [],
  );

  let body: React.ReactNode;
  if (!wallet.ready) body = null;
  else if (!wallet.address) body = <p>{t.connect}</p>;
  else if (state.status !== "ready") body = <LoadState state={state} onRetry={reload} />;
  else {
    const { policyAdmin, indexAdmin, now } = state.data;
    const isPolicyAdmin = wallet.address === policyAdmin;
    const isIndexAdmin = wallet.address === indexAdmin;
    body =
      !isPolicyAdmin && !isIndexAdmin ? (
        <p>{t.notAdmin}</p>
      ) : (
        <>
          {isPolicyAdmin ? <ProductForm now={now} /> : null}
          {isIndexAdmin ? <Oracles /> : null}
        </>
      );
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-bold">{t.title}</h1>
      {body}
    </main>
  );
}
