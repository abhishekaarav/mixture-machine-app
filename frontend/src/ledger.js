export function localTime(now = new Date()) {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 16);
}
export const today = () => localTime().slice(0, 10);
export const money = (amount) => "₹" + amount.toLocaleString("en-IN");
export const sum = (items, field = "amount") =>
  items.reduce((total, row) => total + row[field], 0);
export function balance(data, id) {
  const present = data.attendance.filter(
    (a) => a.labourId === id && a.status === "P",
  );
  const paid = sum(data.payments.filter((p) => p.labourId === id));
  const earned = sum(present, "rateThatDay");
  return { days: present.length, earned, paid, due: earned - paid };
}
export function recipients(data, audience) {
  const list =
    audience === "all"
      ? [...data.contractors, ...data.labours]
      : data[audience];
  const seen = new Set();
  return list.filter((c) => !seen.has(c.phone) && seen.add(c.phone));
}
export function marks(workers, date, status, attendance) {
  return workers.map(({ id: labourId, rate }) => {
    const id = labourId + "_" + date;
    return {
      id,
      labourId,
      date,
      status,
      rateThatDay: attendance.find((a) => a.id === id)?.rateThatDay ?? rate,
    };
  });
}
export const templates = [
  [
    "diwali",
    "दीवाली",
    "नमस्ते {Name} जी, आपको और आपके परिवार को दीपावली की हार्दिक शुभकामनाएँ!",
  ],
  [
    "chhath",
    "छठ पूजा",
    "नमस्ते {Name} जी, आपको और आपके परिवार को छठ पूजा की हार्दिक शुभकामनाएँ!",
  ],
  [
    "holi",
    "होली",
    "नमस्ते {Name} जी, आपको और आपके परिवार को होली की हार्दिक शुभकामनाएँ!",
  ],
  ["eid", "ईद", "नमस्ते {Name} जी, आपको और आपके परिवार को ईद मुबारक!"],
  [
    "available",
    "खाली मशीन",
    "नमस्ते {Name} जी, मिक्सर मशीन खाली है। बुकिंग के लिए फ़ोन करें।",
  ],
].map(([id, title, body]) => ({ id, title, body }));
