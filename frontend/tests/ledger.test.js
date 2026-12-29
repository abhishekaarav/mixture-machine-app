import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { balance, marks, recipients, localTime } from "../src/ledger.js";
import { db, empty, save, synchronize } from "../src/db.js";

test("India date rollover and historical wage accounting", () => {
  assert.equal(localTime(new Date("2026-12-31T19:15:00Z")), "2027-01-01T00:45");
  const [a] = marks([{ id: "l", rate: 450 }], "2026-02-01", "A", []);
  const [corrected] = marks([{ id: "l", rate: 550 }], a.date, "P", [a]);
  const [b] = marks([{ id: "l", rate: 550 }], "2026-02-02", "P", []);
  const data = {
    attendance: [corrected, b, { ...b, status: "A" }],
    payments: [
      { labourId: "l", amount: 200 },
      { labourId: "l", amount: 500 },
      { labourId: "other", amount: 900 },
    ],
  };
  assert.deepEqual(balance(data, "l"), {
    days: 2,
    earned: 1000,
    paid: 700,
    due: 300,
  });
});
test("a number in both groups is only messaged once", () => {
  const list = recipients(
    {
      contractors: [{ phone: "1" }],
      labours: [{ phone: "1" }, { phone: "2" }],
    },
    "all",
  );
  assert.equal(list.length, 2);
});
test("failed uploads persist and a tap racing a pull survives", async () => {
  const one = { id: "1", amount: 500 },
    two = { id: "2", amount: 100 };
  await save("savings", one);
  await assert.rejects(
    synchronize(async () => {
      throw Error("offline");
    }),
  );
  assert.equal(await db.syncQueue.count(), 1);
  const uploaded = [];
  await synchronize(async (path, method, body) => {
    if (method === "PUT") {
      uploaded.push(body);
      return;
    }
    if (uploaded.length === 1) await save("savings", two);
    return { ...empty, savings: uploaded };
  });
  assert.deepEqual(await db.savings.toArray(), [one, two]);
  assert.equal(await db.syncQueue.count(), 0);
});
test("a contact survives an empty snapshot until an explicit deletion arrives", async () => {
  await save("labours", { id: "worker" });
  await synchronize(async () => empty);
  assert.equal(await db.labours.count(), 1);
  await synchronize(async () => ({ ...empty, deletedContacts: ["worker"] }));
  assert.equal(await db.labours.count(), 0);
});
