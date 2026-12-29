const api = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api"
).replace(/\/$/, "");
export async function request(path, method = "GET", body, token) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(api + "/" + path, {
    method,
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(65000),
  });
  if (!res.ok) throw Object.assign(Error("API"), { status: res.status });
  if (res.headers.get("content-type")?.includes("application/json"))
    return res.json();
}
const encoder = new TextEncoder();
async function pinKey(pin, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(pin),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
    key,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function unlock(pin, renew = false) {
  const saved = JSON.parse(localStorage.getItem("session"));
  if (+localStorage.getItem("blocked") > Date.now()) throw Error("slow");
  if (saved && !renew) {
    try {
      const bytes = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: new Uint8Array(saved.iv) },
        await pinKey(pin, new Uint8Array(saved.salt)),
        new Uint8Array(saved.data),
      );
      localStorage.removeItem("misses");
      return new TextDecoder().decode(bytes);
    } catch {
      const count = Number(localStorage.getItem("misses")) + 1;
      localStorage.setItem("misses", count);
      if (count >= 5)
        localStorage.setItem(
          "blocked",
          Date.now() + 60000 * Math.min(count - 4, 15),
        );
      if (!navigator.onLine) throw Error("badPin");
    }
  }
  if (!navigator.onLine) throw Error("needNet");
  const { token } = await request("auth/login", "POST", { pin });
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await pinKey(pin, salt),
    encoder.encode(token),
  );
  localStorage.setItem(
    "session",
    JSON.stringify({
      iv: [...iv],
      salt: [...salt],
      data: [...new Uint8Array(data)],
    }),
  );
  localStorage.removeItem("misses");
  navigator.storage?.persist?.().catch(() => {});
  return token;
}
