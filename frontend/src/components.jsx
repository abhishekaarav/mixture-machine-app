import { useEffect, useRef, useState } from "react";
import {
  Mic,
  X,
  Phone,
  Languages,
  Delete,
  LockKeyhole,
  Check,
  Trash2,
} from "lucide-react";
import { useUI } from "./language";
import { today, localTime } from "./ledger";
import { unlock } from "./auth";

export function Brand() {
  return (
    <strong className="brand">
      <img width="42" height="42" src="/mark.svg" alt="" />
      {useUI().t("app")}
    </strong>
  );
}

export function Language() {
  const { t, lang, setLang } = useUI();
  return (
    <label className="language">
      <Languages size={19} />
      <select
        aria-label={t("language")}
        value={lang}
        onChange={(e) => setLang(+e.target.value)}
      >
        {["हिंदी", "Hinglish", "English"].map((text, i) => (
          <option key={i} value={i}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Login({ open, renew }) {
  const { t } = useUI();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(renew ? "renew" : "");
  const [busy, setBusy] = useState(false);
  async function press(key) {
    if (busy) return;
    if (key === "back") {
      setPin(pin.slice(0, -1));
      return;
    }
    const value = pin + key;
    setPin(value);
    setError("");
    if (value.length === 4) {
      setBusy(true);
      try {
        open(await unlock(value, renew));
      } catch (e) {
        setError(
          e.status === 401
            ? "badPin"
            : e.status === 429
              ? "slow"
              : ["badPin", "slow"].includes(e.message)
                ? e.message
                : "needNet",
        );
        setPin("");
        setBusy(false);
      }
    }
  }
  useEffect(() => {
    function key(e) {
      if (e.target.tagName === "SELECT") return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      if (e.key === "Backspace") press("back");
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="gate">
      <header className="row">
        <Brand />
        <Language />
      </header>
      <div className="login">
        <div className="login-art">
          <img src="/mixer.svg" alt="" />
        </div>
        <div className="keypad">
          <h1>{t("login")}</h1>
          <p role="status" className={error ? "danger" : "muted"}>
            {t(error || (busy ? "loading" : "unlock"))}
          </p>
          <div className="dots">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className={pin.length >= i ? "filled" : ""} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"].map(
              (v) =>
                v ? (
                  <button
                    key={v}
                    disabled={busy}
                    aria-label={v === "back" ? t("erase") : v}
                    onClick={() => press(v)}
                  >
                    {v === "back" ? <Delete /> : v}
                  </button>
                ) : (
                  <span key="lock" className="m-auto text-slate-400">
                    <LockKeyhole />
                  </span>
                ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function VoiceInputButton({ onText }) {
  const { notify, t } = useUI();
  const ref = useRef();
  const [live, setLive] = useState(false);
  useEffect(
    () => () => {
      if (ref.current) {
        ref.current.onerror = null;
        ref.current.abort();
      }
    },
    [],
  );
  function start() {
    if (live) {
      ref.current.stop();
      return;
    }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return notify("micError");
    try {
      const speech = (ref.current = new Speech());
      speech.lang = "hi-IN";
      speech.onresult = (e) => onText(e.results[0][0].transcript);
      speech.onerror = () => notify("micError");
      speech.onend = () => setLive(false);
      speech.start();
      setLive(true);
    } catch {
      notify("micError");
    }
  }
  return (
    <button
      type="button"
      className={"square mic " + (live ? "hot" : "")}
      aria-label={t("voice")}
      aria-pressed={live}
      onClick={start}
    >
      <Mic size={21} />
    </button>
  );
}

export function VoiceField({
  value,
  set,
  label,
  multi = false,
  maxLength = 120,
  ...attrs
}) {
  const Field = multi ? "textarea" : "input";
  return (
    <div className="voice">
      <Field
        value={value}
        aria-label={label}
        maxLength={maxLength}
        onChange={(e) => set(e.target.value)}
        {...attrs}
      />
      <VoiceInputButton
        onText={(s) => set((value + " " + s).trim().slice(0, maxLength))}
      />
    </div>
  );
}
export function Call({ phone }) {
  const { t } = useUI();
  return (
    <a
      className="square call"
      aria-label={t("call") + " " + phone}
      href={"tel:+91" + phone}
    >
      <Phone size={20} />
    </a>
  );
}
export function Sheet({ title, children, close }) {
  const { t } = useUI();
  const ref = useRef();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <div className="row mb-4">
        <h2>{title}</h2>
        <button
          type="button"
          className="square plain"
          aria-label={t("close")}
          onClick={close}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Editor({ form, close }) {
  const { data, commit, t, edit } = useUI();
  const { table, item = {}, date = today() } = form;
  const [v, set] = useState({
    id: crypto.randomUUID(),
    name: "",
    phone: "",
    hasWhatsApp: true,
    site: "",
    note: "",
    date,
    amount: "",
    rate: "",
    paidAt: localTime(),
    contractorId: "",
    ...item,
    ...form.draft,
    ...(form.contractorId ? { contractorId: form.contractorId } : {}),
  });
  const [busy, setBusy] = useState(false);
  const contact = ["contractors", "labours"].includes(table);
  const booking = table === "bookings",
    payment = table === "payments";
  function change(key, value) {
    set((prev) => ({ ...prev, [key]: value }));
  }
  function field(key, type = "text", extra = {}, label = key) {
    const attrs = {
      name: key,
      value: v[key],
      required: !["note", "site"].includes(key),
      ...extra,
    };
    return (
      <div className="field">
        <span>{t(label)}</span>
        {type === "text" ? (
          <VoiceField {...attrs} label={t(label)} set={(s) => change(key, s)} />
        ) : (
          <input
            aria-label={t(label)}
            type={type}
            {...attrs}
            onChange={(e) => change(key, e.target.value)}
          />
        )}
      </div>
    );
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    let record = { id: v.id };
    const { id, phone, hasWhatsApp, date, paidAt, contractorId } = v;
    const amount = Number(v.amount),
      site = v.site.trim(),
      note = v.note.trim();
    if (contact)
      Object.assign(
        record,
        { name: v.name.trim(), phone, site, hasWhatsApp },
        table === "labours" ? { rate: Number(v.rate) } : {},
      );
    if (booking)
      Object.assign(record, {
        contractorId,
        date,
        amount,
        site,
        note,
        name:
          data.contractors.find((c) => c.id === contractorId)?.name || v.name,
        status: v.status || "BOOKED",
      });
    if (payment)
      Object.assign(record, {
        labourId: form.worker.id,
        amount,
        paidAt,
        site,
        note,
      });
    if (table === "savings") Object.assign(record, { amount, date, note });
    setBusy(true);
    if (await commit(table, record)) {
      if (form.back) edit({ ...form.back, contractorId: id });
      else close();
    }
    setBusy(false);
  }
  const title = t(
    item.id
      ? "edit"
      : {
          contractors: "addContractor",
          labours: "addLabour",
          payments: "pay",
          bookings: "newJob",
          savings: "addSaving",
        }[table],
  );
  return (
    <Sheet title={title} close={close}>
      <form onSubmit={submit} className="stack">
        {contact ? (
          <>
            {field("name", "text", { maxLength: 80, pattern: ".*\\S.*" })}
            {field("phone", "tel", {
              inputMode: "numeric",
              pattern: "[6-9][0-9]{9}",
              maxLength: 10,
              placeholder: "9876543210",
            })}
            {field("site")}
            {table === "labours" &&
              field("rate", "number", {
                min: 1,
                max: 99999999,
                inputMode: "numeric",
              })}
            <label className="flex gap-3 items-center min-h-12">
              <input
                type="checkbox"
                checked={v.hasWhatsApp}
                onChange={(e) => change("hasWhatsApp", e.target.checked)}
              />
              {t("hasWhatsApp")}
            </label>
          </>
        ) : (
          <>
            {booking && (
              <>
                <label>
                  {t("pick")}
                  <select
                    required
                    aria-label={t("pick")}
                    value={v.contractorId}
                    onChange={(e) => change("contractorId", e.target.value)}
                  >
                    <option value="">{t("pick")}</option>
                    {data.contractors.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} · {c.phone}
                      </option>
                    ))}
                    {v.contractorId &&
                      !data.contractors.some(
                        (c) => c.id === v.contractorId,
                      ) && <option value={v.contractorId}>{v.name}</option>}
                  </select>
                </label>
                {!item.id && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() =>
                      edit({
                        table: "contractors",
                        back: { ...form, draft: v },
                      })
                    }
                  >
                    + {t("addContractor")}
                  </button>
                )}
              </>
            )}
            {payment && (
              <>
                <h3>{form.worker.name}</h3>
                <div className="grid grid-cols-4 gap-1">
                  {[200, 500, 1000, ""].map((n) => (
                    <button
                      type="button"
                      className="chip"
                      key={n}
                      onClick={(e) => {
                        change("amount", n);
                        e.target.form.elements.amount.focus();
                      }}
                    >
                      {n ? "₹" + n : t("custom")}
                    </button>
                  ))}
                </div>
              </>
            )}
            {field(
              "amount",
              "number",
              {
                inputMode: "numeric",
                min: booking ? 0 : 1,
                max: 99999999,
                required: !booking,
              },
              booking ? "rent" : "amount",
            )}
            {payment
              ? field("paidAt", "datetime-local")
              : field("date", "date")}
            {(payment || booking) &&
              field("site", "text", { required: booking, pattern: ".*\\S.*" })}
            {field("note", "text", { maxLength: 500 })}
          </>
        )}
        <button className="primary" disabled={busy}>
          <Check />
          {t("save")}
        </button>
        {contact && item.id && (
          <button
            type="button"
            className="danger"
            onClick={async () => {
              if (
                confirm(t("confirm") + "\n" + v.name + " · " + v.phone) &&
                (await commit(table, item, true))
              )
                close();
            }}
          >
            <Trash2 />
            {t("delete")}
          </button>
        )}
      </form>
    </Sheet>
  );
}
