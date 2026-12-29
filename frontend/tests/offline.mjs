// Run only against a disposable local database and an API without provider keys.
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import { today } from "../src/ledger.js";

const pin = process.env.TEST_PIN;
const api = "http://127.0.0.1:18128/api";
assert.match(pin || "", /^\d{4}$/);
const server = await preview({
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
page.setDefaultTimeout(18000);
page.on("pageerror", (e) => console.error(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) console.log(r.url(), r.status());
});
const button = (name) => page.getByRole("button", { name, exact: true });
const tap = (name) => button(name).click();
const fill = (name, value) =>
  page.getByLabel(name, { exact: true }).fill(value);
const inputPin = async () => {
  for (const digit of pin) await tap(digit);
};
const shot = async (name) => {
  if (process.env.SHOTS)
    await page.screenshot({
      path: process.env.SHOTS + "/" + name + ".png",
      fullPage: true,
    });
};
const number = String(Date.now()).slice(-9);
const customer = "Kiran " + number.slice(-4),
  worker = "Vijay " + number.slice(-4);
const sync = () => button("Online (Synced)").waitFor();
const stop = () => page.getByRole("dialog").waitFor({ state: "hidden" });
async function save() {
  await tap("Save");
  await stop();
}
try {
  const auth = await fetch(api + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });
  assert.equal(auth.status, 200);
  const { token } = await auth.json();
  async function snapshot() {
    const response = await fetch(api + "/snapshot", {
      headers: { Authorization: "Bearer " + token },
    });
    assert.equal(response.status, 200);
    return response.json();
  }
  assert.equal((await fetch(api + "/snapshot")).status, 401);
  const before = await snapshot();
  await page.goto("http://127.0.0.1:4173/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await shot("login");
  await page.getByRole("combobox").selectOption("2");
  await inputPin();
  await sync();
  await shot("home");
  console.log("Online unlock and API verified");
  await ctx.setOffline(true);
  await tap("Contractors");
  await tap("Add");
  await fill("Name", customer);
  await fill("Mobile number", "9" + number);
  await save();
  await page
    .locator("article")
    .filter({ hasText: customer })
    .getByText("New booking")
    .click();
  await fill("Rent (₹)", "3000");
  await fill("Site", "Patna");
  await save();
  await tap("Labour");
  await tap("Add");
  await fill("Name", worker);
  await fill("Mobile number", "8" + number);
  await fill("Daily wage (₹)", "650");
  await page.getByRole("checkbox").uncheck();
  await save();
  await tap("Mark all present");
  const card = page.locator("article").filter({ hasText: worker });
  await card.getByText("₹650", { exact: false }).first().waitFor();
  await card.getByText("Record payment").click();
  await tap("₹200");
  await fill("Note", "Advance");
  await save();
  await card.getByText("Balance ₹450").waitFor();
  await shot("workers");
  await tap("Savings");
  await tap("Add savings");
  await fill("Amount (₹)", "1400");
  await save();
  await tap("Messages");
  await tap("Everyone");
  await tap("Diwali");
  const body = await page.getByRole("textbox").inputValue();
  assert(body.includes("{Name}"));
  await page.getByRole("textbox").press("Enter");
  await page.getByText("Will send when online").waitFor();
  await shot("offline");
  await page.reload();
  await inputPin();
  await page.getByText("Will send when online").waitFor();
  await tap("Labour");
  await card.getByText("Balance ₹450").waitFor();
  assert.equal((await snapshot()).payments.length, before.payments.length);
  console.log("Offline queue, balance and cached deep link verified");
  await ctx.setOffline(false);
  await sync();
  const after = await snapshot();
  assert.equal(after.payments.length, before.payments.length + 1);
  assert.equal(after.savings.length, before.savings.length + 1);
  assert(after.bookings.some((b) => b.name === customer && b.date === today()));
  assert(
    after.logs.some(
      (l) =>
        l.name === customer &&
        l.channel === "WHATSAPP" &&
        l.body.includes(customer),
    ),
  );
  assert(
    after.logs.some(
      (l) =>
        l.name === worker && l.channel === "SMS" && l.body.includes(worker),
    ),
  );
  await tap("Home");
  await shot("booked");
  await page.setViewportSize({ width: 1320, height: 880 });
  await shot("desktop");
  await page.getByRole("combobox").selectOption("0");
  await shot("hindi");
  await page.getByRole("combobox").selectOption("1");
  await tap("Sandesh");
  await page.getByText("Demo · nahi bheja").first().waitFor({ timeout: 32000 });
  const logs = (await snapshot()).logs;
  assert(logs.every((l) => l.status === "MOCK"));
  console.log(
    "Reconnect, channels, personalization, mock delivery and languages verified",
  );
  await page.getByRole("combobox").selectOption("2");
  await tap("Labour");
  await card.getByRole("button", { name: "A", exact: true }).click();
  await card.getByText("Balance ₹-200").waitFor();
  await sync();
  await tap("Edit " + worker);
  await fill("Daily wage (₹)", "900");
  await save();
  await card.getByRole("button", { name: "P", exact: true }).click();
  await card.getByText("Balance ₹450").waitFor();
  await sync();
  await tap("Contractors");
  await tap("Edit " + customer);
  page.once("dialog", (dialog) => dialog.dismiss());
  await tap("Delete");
  await button("Save").waitFor();
  page.once("dialog", (dialog) => dialog.accept());
  await tap("Delete");
  await stop();
  await sync();
  const final = await snapshot();
  assert(!final.contractors.some((c) => c.name === customer));
  assert(final.bookings.some((b) => b.name === customer));
  console.log(
    "Rate snapshot, cancel deletion, confirmed deletion and preserved booking verified",
  );
} catch (e) {
  console.error((await page.locator("body").innerText()).slice(0, 900));
  await shot("failed");
  throw e;
} finally {
  await browser.close();
  server.httpServer.close();
}
