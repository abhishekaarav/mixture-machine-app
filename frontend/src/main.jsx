import React, { useCallback, useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  House,
  ContactRound,
  HardHat,
  PiggyBank,
  Send,
  LockKeyhole,
  CloudCheck,
  CloudOff,
  RefreshCw,
} from "lucide-react";
import { UI, translator } from "./language";
import { Brand, Language, Login, Editor } from "./components";
import { Home, AddressBook, Savings, Messages } from "./screens";
import { empty, readAll, save, synchronize } from "./db";
import { request } from "./auth";
import "@fontsource-variable/noto-sans-devanagari";
import "./style.css";
const pages = {
  home: House,
  contractors: ContactRound,
  labours: HardHat,
  savings: PiggyBank,
  messages: Send,
};
function current() {
  const key = location.pathname.split("/")[1];
  return Object.hasOwn(pages, key) ? key : "home";
}

function App() {
  const [lang, setLang] = useState(+localStorage.getItem("language") || 0);
  const t = translator(lang);
  const [token, open] = useState("");
  const [renew, setRenew] = useState(false);
  const [notice, notify] = useState("");
  useEffect(() => {
    localStorage.setItem("language", lang);
    document.documentElement.lang = ["hi", "hi-Latn", "en"][lang];
    document.title = t("app");
  }, [lang]);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => notify(""), 3200);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  return (
    <UI.Provider value={{ t, lang, setLang, notify }}>
      {token ? (
        <Dashboard
          token={token}
          lock={(expired) => {
            open("");
            setRenew(expired);
          }}
        />
      ) : (
        <Login renew={renew} open={open} />
      )}
      {notice &&
        createPortal(
          <div className="toast" role="status">
            {t(notice)}
          </div>,
          document.querySelector("dialog[open]") || document.body,
        )}
    </UI.Provider>
  );
}
function Dashboard({ token, lock }) {
  const ui = React.useContext(UI);
  const { t, notify } = ui;
  const [page, setPage] = useState(current);
  const [form, edit] = useState(null);
  const data = useLiveQuery(readAll, [], empty);
  const [status, setStatus] = useState(
    navigator.onLine ? "syncing" : "offline",
  );
  const running = useRef(false),
    again = useRef(false),
    alive = useRef(true);
  const sync = useCallback(async () => {
    if (!alive.current) return;
    if (!navigator.onLine) {
      setStatus("offline");
      return;
    }
    if (running.current) {
      again.current = true;
      return;
    }
    running.current = true;
    setStatus("syncing");
    try {
      const task = () =>
        synchronize((path, method, body) => request(path, method, body, token));
      if (navigator.locks) await navigator.locks.request("machine-sync", task);
      else await task();
      setStatus(navigator.onLine ? "online" : "offline");
    } catch (e) {
      if (e.status === 401 && alive.current) lock(true);
      else setStatus(navigator.onLine ? "error" : "offline");
    } finally {
      running.current = false;
      if (again.current) {
        again.current = false;
        sync();
      }
    }
  }, [token]);
  useEffect(() => {
    alive.current = true;
    sync();
    function handle() {
      if (document.visibilityState === "visible") sync();
    }
    function back() {
      setPage(current());
      edit(null);
    }
    addEventListener("online", sync);
    addEventListener("offline", sync);
    addEventListener("popstate", back);
    document.addEventListener("visibilitychange", handle);
    const timer = setInterval(handle, 15000);
    return () => {
      alive.current = false;
      clearInterval(timer);
      removeEventListener("online", sync);
      removeEventListener("offline", sync);
      removeEventListener("popstate", back);
      document.removeEventListener("visibilitychange", handle);
    };
  }, [sync]);
  async function commit(table, row, remove = false) {
    try {
      await save(table, row, remove);
    } catch {
      notify("storage");
      return false;
    }
    notify(
      table === "messages" ? (navigator.onLine ? "QUEUED" : "queued") : "saved",
    );
    sync();
    return true;
  }
  function go(key) {
    if (page !== key)
      history.pushState({}, "", key === "home" ? "/" : "/" + key);
    edit(null);
    setPage(key);
    scrollTo(0, 0);
  }
  const count = data.syncQueue.length;
  const state = status === "online" && count ? "syncing" : status;
  const Icon = {
    online: CloudCheck,
    syncing: RefreshCw,
    offline: CloudOff,
    error: CloudOff,
  }[state];
  return (
    <UI.Provider value={{ ...ui, data, edit, commit, go }}>
      <div className="layout">
        <nav>
          <Brand />
          {Object.entries(pages).map(([id, Symbol]) => (
            <button
              key={id}
              className={id === page ? "selected" : ""}
              onClick={() => go(id)}
            >
              <Symbol size={23} />
              {t(id)}
            </button>
          ))}
        </nav>
        <main>
          <header className="row top">
            <Brand />
            <button
              onClick={sync}
              className={"pill " + state}
              aria-label={state === "error" ? t("retry") : undefined}
            >
              <Icon
                size={17}
                className={state === "syncing" ? "animate-spin" : ""}
              />
              {t(state === "error" ? "retry" : state)}
              {count > 0 ? " · " + count : ""}
            </button>
            <div className="flex items-center">
              <Language />
              <button
                className="square plain"
                aria-label={t("lock")}
                onClick={() => lock(false)}
              >
                <LockKeyhole size={20} />
              </button>
            </div>
          </header>
          {state === "error" && <p className="error">{t("error")}</p>}
          {page === "home" ? (
            <Home />
          ) : page === "savings" ? (
            <Savings />
          ) : page === "messages" ? (
            <Messages />
          ) : (
            <AddressBook key={page} table={page} />
          )}
          {form && (
            <Editor
              key={"editor-" + form.table}
              form={form}
              close={() => edit(null)}
            />
          )}
        </main>
      </div>
    </UI.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
