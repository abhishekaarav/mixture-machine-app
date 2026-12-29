import Dexie from "dexie";

export const db = new Dexie("machine-khata");
export const tables = [
  "contractors",
  "labours",
  "bookings",
  "attendance",
  "payments",
  "savings",
  "templates",
  "logs",
];
db.version(1).stores({
  ...Object.fromEntries(tables.map((t) => [t, "id"])),
  syncQueue: "++seq,table",
});
export const empty = Object.fromEntries(
  [...tables, "syncQueue"].map((name) => [name, []]),
);
export async function readAll() {
  return Object.fromEntries(
    await Promise.all(
      [...tables, "syncQueue"].map(async (name) => [
        name,
        await db.table(name).toArray(),
      ]),
    ),
  );
}

// A local change and its outbound operation must always commit together.
export function save(table, entries, remove = false) {
  const rows = Array.isArray(entries) ? entries : [entries];
  return db.transaction(
    "rw",
    db.syncQueue,
    ...(table === "messages" ? [] : [db.table(table)]),
    async () => {
      for (const row of rows) {
        if (table !== "messages") {
          if (remove) await db.table(table).delete(row.id);
          else await db.table(table).put(row);
        }
        await db.syncQueue.add({ table, row, remove });
      }
    },
  );
}

export async function synchronize(request) {
  while (true) {
    let job;
    while ((job = await db.syncQueue.orderBy("seq").first())) {
      const { seq, table, row, remove } = job;
      if (remove) await request(table + "/" + row.id, "DELETE");
      else {
        const payload = { ...row };
        if (table === "attendance") delete payload.id;
        await request(table, table === "messages" ? "POST" : "PUT", payload);
      }
      await db.syncQueue.delete(seq);
    }
    const snapshot = await request("snapshot");
    if (tables.some((name) => !Array.isArray(snapshot[name])))
      throw Error("Invalid snapshot");
    const applied = await db.transaction("rw", db.tables, async () => {
      // A tap during the network request must survive the older server snapshot.
      if (await db.syncQueue.count()) return false;
      for (const name of tables) {
        const table = db.table(name);
        if (name === "contractors" || name === "labours") {
          await table.bulkDelete(snapshot.deletedContacts || []);
        } else await table.clear();
        await table.bulkPut(snapshot[name]);
      }
      return true;
    });
    if (applied) return;
  }
}
