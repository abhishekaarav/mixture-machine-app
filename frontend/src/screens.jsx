import { useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  HardHat,
  PiggyBank,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  HandCoins,
  MapPin,
  CheckCheck,
  Send,
  Users,
  ArrowUpRight,
  CalendarCheck2,
} from "lucide-react";
import { useUI, dateText } from "./language";
import {
  money,
  sum,
  today,
  marks,
  balance,
  recipients,
  templates,
} from "./ledger";
import { Call, VoiceField, Sheet } from "./components";

function Add({ onClick, label }) {
  return (
    <button className="primary" onClick={onClick}>
      <Plus size={21} />
      {label}
    </button>
  );
}
function Metric({ title, value, icon: Icon, tone, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag onClick={onClick} className="card metric">
      <div className="row">
        <Icon size={22} className={tone} />
        {onClick && <ArrowUpRight className="text-slate-400" size={17} />}
      </div>
      <b>{value}</b>
      <span>{title}</span>
    </Tag>
  );
}
function Edit({ item, table }) {
  const { edit, t } = useUI();
  return (
    <button
      className="square plain"
      aria-label={t("edit") + " " + (item.name || item.date)}
      onClick={() => edit({ table, item })}
    >
      <Pencil size={19} />
    </button>
  );
}
const pad = (n) => String(n).padStart(2, "0");
export function Home() {
  const { t, data, lang, edit, go, commit } = useUI();
  const day = today();
  const [date, choose] = useState(day);
  const [year, month] = date.split("-").map(Number);
  const prefix = date.slice(0, 7);
  const first = new Date(year, month - 1, 1).getDay();
  const count = new Date(year, month, 0).getDate();
  function move(delta) {
    const m = new Date(year, month - 1 + delta, 1);
    choose(m.getFullYear() + "-" + pad(m.getMonth() + 1) + "-01");
  }
  const active = data.bookings.filter((b) => b.status !== "CANCELLED");
  const next = active
    .filter((b) => b.date >= day && b.status === "BOOKED")
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const list = data.bookings.filter((b) => b.date === date);
  return (
    <div className="stack">
      <section className="hero">
        <div>
          <span className="flex items-center gap-2 text-sky-100">
            <CalendarDays size={18} />
            {next ? t("next") + " · " : ""}
            {dateText(next?.date || day, lang, {
              weekday: "short",
              day: "numeric",
              month: "long",
            })}
          </span>
          <h1>{next?.name || t("availableNow")}</h1>
          <p>{next ? next.site + " · " + money(next.amount) : t("emptyJob")}</p>
          <div className="flex gap-2 mt-4 flex-wrap">
            <button
              className="gold"
              onClick={() => edit({ table: "bookings" })}
            >
              <CalendarPlus size={20} />
              {t("newJob")}
            </button>
            {next && (
              <button
                className="square bg-white/15"
                aria-label={t("next")}
                onClick={() => {
                  choose(next.date);
                  document
                    .querySelector(".day-list")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <ChevronRight />
              </button>
            )}
          </div>
        </div>
        <img src="/mixer.svg" alt="" />
      </section>
      <div className="grid grid-cols-3 gap-2 md:gap-4">
        <Metric
          title={t("monthJobs")}
          icon={CalendarCheck2}
          tone="text-blue-700"
          value={
            active.filter((x) => x.date.startsWith(day.slice(0, 7))).length
          }
        />
        <Metric
          title={t("presentToday")}
          icon={HardHat}
          tone="text-amber-700"
          value={
            data.attendance.filter(
              (a) =>
                a.date === day &&
                a.status === "P" &&
                data.labours.some((l) => l.id === a.labourId),
            ).length +
            " / " +
            data.labours.length
          }
          onClick={() => go("labours")}
        />
        <Metric
          title={t("monthSavings")}
          icon={PiggyBank}
          tone="text-emerald-700"
          value={money(
            sum(data.savings.filter((x) => x.date.startsWith(day.slice(0, 7)))),
          )}
          onClick={() => go("savings")}
        />
      </div>
      <div className="two">
        <section className="card calendar">
          <div className="row">
            <h2>{t("calendar")}</h2>
            <button className="link" onClick={() => choose(day)}>
              {t("today")}
            </button>
          </div>
          <div className="row">
            <button
              className="square plain"
              aria-label={t("prev")}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <strong>
              {dateText(date, lang, { month: "long", year: "numeric" })}
            </strong>
            <button
              className="square plain"
              aria-label={t("forward")}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center">
            {t("week")
              .split(" ")
              .map((w) => (
                <small className="py-2" key={w}>
                  {w}
                </small>
              ))}
            {Array.from({ length: first }, (_, i) => (
              <span key={"s" + i} />
            ))}
            {Array.from({ length: count }, (_, i) => {
              const d = prefix + "-" + pad(i + 1),
                jobs = active.filter((b) => b.date === d);
              return (
                <button
                  key={d}
                  aria-label={d}
                  aria-pressed={d === date}
                  className={"day " + (d === day ? "today" : "")}
                  onClick={() => choose(d)}
                >
                  {i + 1}
                  <span>
                    {["BOOKED", "COMPLETED"].map(
                      (s) =>
                        jobs.some((j) => j.status === s) && (
                          <i className={s} key={s} />
                        ),
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="legend">
            <span>
              <i className="BOOKED" />
              {t("BOOKED")}
            </span>
            <span>
              <i className="COMPLETED" />
              {t("COMPLETED")}
            </span>
          </div>
        </section>
        <div className="day-list stack">
          <div className="row">
            <h2>{dateText(date, lang)}</h2>
            <button
              className="square secondary"
              aria-label={t("add")}
              onClick={() => edit({ table: "bookings", date })}
            >
              <Plus />
            </button>
          </div>
          {!list.length && (
            <div className="empty card">
              <CalendarDays />
              {t("emptyDay")}
            </div>
          )}
          {list.map((b) => {
            const c = data.contractors.find((x) => x.id === b.contractorId);
            function change(status) {
              commit("bookings", { ...b, status });
            }
            return (
              <article className="card" key={b.id}>
                <div className="row">
                  <h3>{b.name}</h3>
                  <div className="flex">
                    <Edit item={b} table="bookings" />
                    {c && <Call phone={c.phone} />}
                  </div>
                </div>
                <p className="flex gap-1 items-center">
                  <MapPin size={17} />
                  {b.site} · {money(b.amount)}
                </p>
                <p className="muted">{b.note}</p>
                <div className="flex items-center gap-2 mt-2">
                  <i className={b.status} />
                  {t(b.status)}
                </div>
                {b.status === "BOOKED" ? (
                  <div className="flex flex-wrap gap-x-3">
                    <button
                      className="link"
                      onClick={() => change("COMPLETED")}
                    >
                      {t("finish")}
                    </button>
                    <button
                      className="danger"
                      onClick={() =>
                        confirm(t("cancelJob") + "?") && change("CANCELLED")
                      }
                    >
                      {t("cancelJob")}
                    </button>
                  </div>
                ) : (
                  <button className="link" onClick={() => change("BOOKED")}>
                    {t("reopen")}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function History({ worker, close }) {
  const { data, t, lang } = useUI();
  const stats = balance(data, worker.id);
  const payments = data.payments
    .filter((p) => p.labourId === worker.id)
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
  const days = data.attendance
    .filter((x) => x.labourId === worker.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Sheet title={worker.name} close={close}>
      <div className="summary">
        {["days", "earned", "paid", "due"].map((k) => (
          <div key={k}>
            {t(k)} <b>{k === "days" ? stats[k] : money(stats[k])}</b>
          </div>
        ))}
      </div>
      <h3 className="mt-5">{t("payments")}</h3>
      {!payments.length && <p className="muted">{t("none")}</p>}
      {payments.map((p) => (
        <div key={p.id} className="line">
          <div className="row">
            <span>
              {dateText(p.paidAt.slice(0, 10), lang)} · {p.paidAt.slice(11, 16)}
            </span>
            <b>{money(p.amount)}</b>
          </div>
          <p>{[p.site, p.note].filter(Boolean).join(" · ")}</p>
        </div>
      ))}
      <h3 className="mt-5">{t("attendance")}</h3>
      {days.map((a) => (
        <div className="row line" key={a.id}>
          <span>{dateText(a.date, lang)}</span>
          <strong className={a.status === "P" ? "text-emerald-800" : "danger"}>
            {a.status} · {money(a.status === "P" ? a.rateThatDay : 0)}
          </strong>
        </div>
      ))}
    </Sheet>
  );
}
export function AddressBook({ table }) {
  const { t, data, edit, commit } = useUI();
  const labour = table === "labours";
  const [query, search] = useState(""),
    [date, choose] = useState(today()),
    [worker, show] = useState(null);
  const list = data[table]
    .filter((x) =>
      (x.name + " " + x.phone)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "hi"));
  function mark(workers, status) {
    if (date && date <= today())
      commit("attendance", marks(workers, date, status, data.attendance));
  }
  return (
    <div className="stack">
      <div className="row">
        <h1>
          {t(table)} <small>{data[table].length}</small>
        </h1>
        <Add label={t("add")} onClick={() => edit({ table })} />
      </div>
      <VoiceField
        value={query}
        set={search}
        label={t("search")}
        placeholder={t("search")}
      />
      {labour && (
        <div className="row attendance-controls">
          <label>
            {t("attendance")}
            <input
              type="date"
              aria-label={t("date")}
              max={today()}
              value={date}
              onChange={(e) => choose(e.target.value)}
            />
          </label>
          <button
            className="positive"
            disabled={!data.labours.length || !date || date > today()}
            onClick={() => mark(data.labours, "P")}
          >
            <CheckCheck size={20} />
            {t("allPresent")}
          </button>
        </div>
      )}
      {!list.length && (
        <div className="empty card">
          <Users />
          {t("empty")}
          <Add
            label={t(labour ? "addLabour" : "addContractor")}
            onClick={() => edit({ table })}
          />
        </div>
      )}
      <div className="two">
        {list.map((c) => {
          const stats = labour && balance(data, c.id);
          const marked = data.attendance.find(
            (a) => a.id === c.id + "_" + date,
          );
          return (
            <article className="card" key={c.id}>
              <div className="row">
                <div>
                  <h3>{c.name}</h3>
                  <p className="muted">
                    {c.phone} · {c.hasWhatsApp ? "WhatsApp" : "SMS"}
                  </p>
                </div>
                <div className="flex">
                  <Edit item={c} table={table} />
                  <Call phone={c.phone} />
                </div>
              </div>
              {c.site && <p className="muted mt-2">{c.site}</p>}
              {labour ? (
                <>
                  <div className="row line">
                    <div>
                      {money(marked?.rateThatDay ?? c.rate)}{" "}
                      <small>
                        {" "}
                        · {t("days")} {stats.days}
                      </small>
                      <br />
                      <b>
                        {t("due")} {money(stats.due)}
                      </b>
                    </div>
                    <div className="flex gap-2">
                      {["P", "A"].map((s) => (
                        <button
                          className={"square mark " + s}
                          key={s}
                          disabled={!date || date > today()}
                          aria-pressed={marked?.status === s}
                          onClick={() => mark([c], s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="row">
                    <button className="link" onClick={() => show(c)}>
                      {t("history")}
                    </button>
                    <button
                      className="secondary"
                      onClick={() => edit({ table: "payments", worker: c })}
                    >
                      <HandCoins size={19} />
                      {t("pay")}
                    </button>
                  </div>
                </>
              ) : (
                <button
                  className="link"
                  onClick={() =>
                    edit({ table: "bookings", contractorId: c.id })
                  }
                >
                  <CalendarPlus size={19} />
                  {t("newJob")}
                </button>
              )}
            </article>
          );
        })}
      </div>
      {worker && <History worker={worker} close={() => show(null)} />}
    </div>
  );
}
export function Savings() {
  const { data, t, lang, edit } = useUI();
  const [month, setMonth] = useState(today().slice(5, 7)),
    [year, setYear] = useState(today().slice(0, 4));
  const years = Array.from(
    new Set([
      ...data.savings.map((s) => s.date.slice(0, 4)),
      ...Array.from({ length: 6 }, (_, i) => String(+today().slice(0, 4) - i)),
    ]),
  )
    .sort()
    .reverse();
  const annual = data.savings.filter((s) => s.date.startsWith(year));
  const list = annual
    .filter((s) => s.date.slice(5, 7) === month)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="stack">
      <div className="row">
        <h1>{t("savings")}</h1>
        <Add
          label={t("addSaving")}
          onClick={() => edit({ table: "savings" })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <select
          aria-label={t("month")}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={pad(i + 1)}>
              {dateText(year + "-" + pad(i + 1) + "-01", lang, {
                month: "long",
              })}
            </option>
          ))}
        </select>
        <select
          aria-label={t("year")}
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <Metric
          title={t("monthSavings")}
          value={money(sum(list))}
          icon={PiggyBank}
          tone="text-emerald-700"
        />
        <Metric
          title={t("yearSavings")}
          value={money(sum(annual))}
          icon={CalendarDays}
          tone="text-blue-700"
        />
      </div>
      <section className="card">
        {!list.length && <p className="empty">{t("noSavings")}</p>}
        {list.map((s) => (
          <div className="line row" key={s.id}>
            <div>
              <b>{money(s.amount)}</b>
              <p>{s.note}</p>
            </div>
            <div className="flex items-center shrink-0">
              <small>{dateText(s.date, lang)}</small>
              <Edit item={s} table="savings" />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export function Messages() {
  const { data, commit, t, lang } = useUI();
  const [audience, select] = useState("contractors"),
    [body, write] = useState(""),
    [busy, setBusy] = useState(false);
  const selected = recipients(data, audience);
  const wa = selected.filter((c) => c.hasWhatsApp).length;
  const queue = data.syncQueue.filter((j) => j.table === "messages");
  const ready = selected.length > 0 && body.trim() && !busy;
  async function send() {
    if (!ready) return;
    setBusy(true);
    if (
      await commit("messages", {
        id: crypto.randomUUID(),
        body: body.trim(),
        audience,
        recipients: selected.map((c) => c.id),
      })
    )
      write("");
    setBusy(false);
  }
  return (
    <div className="stack">
      <h1>{t("messages")}</h1>
      <div className="two">
        <section className="card stack">
          <div className="flex gap-2 flex-wrap">
            {templates.map((x) => (
              <button
                className="chip"
                key={x.id}
                onClick={() =>
                  write(
                    data.templates.find((a) => a.id === x.id)?.body || x.body,
                  )
                }
              >
                {t(x.id)}
              </button>
            ))}
          </div>
          <VoiceField
            multi
            value={body}
            maxLength={500}
            set={write}
            label={t("compose")}
            placeholder={t("compose")}
            rows={5}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                send();
              }
            }}
          />
          <div className="row">
            <small>{t("placeholder")}</small>
            <button
              className="chip"
              onClick={() => write((body + " {Name}").trim().slice(0, 500))}
            >
              {"{Name}"}
            </button>
          </div>
          <div className="segments">
            {[
              ["contractors", "onlyC"],
              ["labours", "onlyL"],
              ["all", "all"],
            ].map(([id, key]) => (
              <button
                aria-pressed={id === audience}
                key={id}
                onClick={() => select(id)}
              >
                {t(key)}
              </button>
            ))}
          </div>
          <small>
            WhatsApp · {wa} &nbsp; SMS · {selected.length - wa}
          </small>
          <button disabled={!ready} onClick={send} className="primary">
            <Send size={20} />
            {t("send")} ({selected.length})
          </button>
        </section>
        <section className="card">
          <h2>{t("reports")}</h2>
          {queue.map((q) => (
            <div className="line" key={q.seq}>
              <strong>{t("queued")}</strong>
              <p>{q.row.body}</p>
            </div>
          ))}
          {!queue.length && !data.logs.length && (
            <p className="empty">{t("none")}</p>
          )}
          {[...data.logs]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((log) => (
              <div key={log.id} className="line">
                <div className="row">
                  <b>{log.name}</b>
                  <small className={"report " + log.status}>
                    {t(log.status)}
                  </small>
                </div>
                <small>
                  {log.channel === "SMS" ? "SMS" : "WhatsApp"} · {log.phone} ·{" "}
                  {new Date(log.createdAt).toLocaleString(
                    lang === 0 ? "hi-IN" : "en-IN",
                    {
                      timeZone: "Asia/Kolkata",
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "numeric",
                    },
                  )}
                </small>
                <p className="mt-1">{log.body}</p>
              </div>
            ))}
        </section>
      </div>
    </div>
  );
}
