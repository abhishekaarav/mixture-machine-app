# मशीन खाता · Machine Khata

A single-owner concrete mixer rental ledger for Android and desktop. The interface starts in Hindi. Select Hinglish or English in the header. Dates, attendance and payment times follow India time. Amounts are whole rupees.

## Go live

Use one Atlas database, one Render service, and one permanent Vercel production domain. Keep the API and frontend on HTTPS. The only public build setting is `VITE_API_BASE_URL`. Never paste the PIN, Atlas credentials, JWT secret or provider keys into the frontend, a GitHub issue, or a commit.

### 1. MongoDB Atlas

1. [Create an Atlas project and cluster](https://www.mongodb.com/docs/atlas/getting-started/). Select the free M0 option and a nearby supported region. Create a database user with read/write access to **mixture**. Use a generated password.
2. Under Connect → Drivers, copy the SRV connection string. Supply the database name before the question mark. URL-encode special characters in the credentials. For example, `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/mixture?retryWrites=true&w=majority`.
3. Save this value privately for Render. Add the Render service's outbound ranges to the [Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/) in the next step. For local testing against Atlas, add only your own temporary IP. Do not open the database to the entire internet.

### 2. Render backend

1. In [Render](https://render.com/docs/docker), create a Web Service from `abhishekaarav/mixture-machine-app`, branch `main`. Set **Root Directory** to `backend`, runtime to Docker, Dockerfile path to `./Dockerfile`, and health check to `/health`. The image runs as an unprivileged user and honors Render's `PORT`.
2. Generate a fresh secret locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Set these server-only environment variables in the dashboard.

| Variable | Value |
| --- | --- |
| MONGODB_URI | The complete Atlas URI from step 1 |
| APP_LOGIN_PIN | A private four-digit PIN, including any leading zero |
| JWT_SECRET | The generated random value, at least 32 bytes |
| CORS_ALLOWED_ORIGINS | Exact frontend origin such as `https://your-khata.vercel.app` with no slash or path. Separate additional trusted origins with commas. |
| WHATSAPP_TOKEN, SMS_API_KEY | Leave empty for the first test. Each unconfigured channel logs MOCK. |

3. After creating the service, copy its [outbound IP ranges](https://render.com/docs/outbound-ip-addresses) from Connect → Outbound into Atlas. Redeploy if the first attempt started before Atlas allowed the service. The app seeds its five templates on startup.
4. Copy the actual Render URL and check it from PowerShell. Expect `ok` and HTTP 401 respectively.

```powershell
$api = "https://YOUR-SERVICE.onrender.com"
curl.exe "$api/health"
curl.exe -i "$api/api/snapshot"
```

A sleeping service may take time to respond. Wait for startup and retry. Choose an always-on service if first-login delay or delayed broadcasts would interfere with work.

### 3. Vercel frontend

1. Import the same branch in [Vercel](https://vercel.com/docs/frameworks/frontend/vite). Use root `frontend`, framework Vite, install command `npm ci`, build command `npm run build`, output `dist`, and Node 22.12+.
2. Set the production variable `VITE_API_BASE_URL=https://YOUR-SERVICE.onrender.com/api`. Include **/api**. Deploy. Every change to this variable requires a new frontend build.
3. Copy the assigned production origin into Render's `CORS_ALLOWED_ORIGINS` and save/redeploy. Use the same URL on both devices. The SPA rewrite supports refreshing routes including `/labours`. The service worker caches the application shell, fonts and icons. Business data is stored in IndexedDB.
4. Alternatively deploy from the frontend directory with the Vercel CLI. Use the current directory as the project root for this workflow. Enter the same HTTPS API URL at the prompt.

```powershell
Set-Location frontend
npm ci
npm run build
npx vercel login
npx vercel link
npx vercel env add VITE_API_BASE_URL production
npx vercel --prod
```

### 4. Hand over the phone

- In Chrome on Android, open the production URL online. Enter the PIN, wait for the green synced indicator, then use Chrome's menu to install the app or add it to the home screen. Open the installed copy once online. Each new browser or device requires its own initial online login.
- Add a contractor and a worker. Use a 10-digit Indian mobile number. Check the WhatsApp switch accurately. A tap on the green phone icon opens the dialler. Contact removal is under Edit → Delete and asks for confirmation. Financial history is retained.
- Use Home → New booking, or select a day on the calendar and tap +. Bookings have blue dots. Mark work complete to turn the dot green. Missed jobs stay booked until explicitly completed or cancelled.
- Under Labour pick a day, then P or A. “Sab Present Karo” applies to every worker, including those outside a search. The first mark saves that day's rate. The balance sums each present day's saved wage and subtracts every partial payment. Negative balance means an advance. Open the worker's ledger to inspect individual entries.
- Try airplane mode. Lock and reopen, enter the PIN, save a small meaningful entry, then reconnect and leave the app unlocked until the pending count disappears. Verify on the laptop. Tap the status indicator to retry. Check a mock broadcast before setting provider credentials.
- Hindi dictation uses the browser's `hi-IN` speech service. Allow microphone access on HTTPS. Some Android speech services require internet. Typing and saving work offline.

## Broadcast setup

The five chips insert Hindi text for the recipients, regardless of interface language. The exact text is in [Templates.java](backend/src/main/java/com/mixturemachine/app/config/Templates.java). Type a custom message or dictate, insert `{Name}`, select the audience, and press Enter or Send. Shift+Enter adds a line. **Sending is immediate** and can incur provider charges. Obtain permission from recipients and follow provider rules. Offline recipients are selected at the time of the tap. A number in both groups is sent once. A WhatsApp-enabled number uses WhatsApp. All others use SMS.

- **WhatsApp Cloud API** uses `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` (Meta phone number ID) and `WHATSAPP_VERSION` (default v23.0, set to a supported Graph version for the account). For business-initiated greetings, submit [Meta templates](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account/message_templates/) with language `hi` and one body variable `{{1}}` in place of `{Name}`. Set each approved name in the corresponding `WHATSAPP_TEMPLATE_DIWALI`, `_CHHATH`, `_HOLI`, `_EID`, or `_AVAILABLE` setting, using the full names in [the backend example](backend/.env.example). Exact matching text uses that template. Other text uses a free-form message and can be rejected outside the permitted customer service window.
- For WhatsApp delivery events configure [Meta webhooks](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/) at `https://YOUR-SERVICE.onrender.com/api/messages/webhook/whatsapp`, subscribe to messages, set your chosen `WHATSAPP_VERIFY_TOKEN` and Meta `WHATSAPP_APP_SECRET`. The API validates the signature on the original request bytes.
- **SMS** uses [Fast2SMS Quick SMS](https://docs.fast2sms.com/reference/quick-sms-post), route `q`. Set `SMS_API_KEY` only after confirming the account is enabled for these messages. For [delivery events](https://docs.fast2sms.com/reference/sms-webhook) configure a standard JSON POST to `https://YOUR-SERVICE.onrender.com/api/messages/webhook/sms`. Keep the `request_id` and `status` variables and add a fixed `webhook_token` field matching the server’s `SMS_WEBHOOK_TOKEN`. Use a separately generated secret. The API also accepts the secret via an `X-Webhook-Token` header.
- Reports refresh while open. MOCK means no external send. ACCEPTED/SENT do not establish receipt. DELIVERED/READ depend on callbacks. Check FAILED or UNKNOWN with the provider before manually sending again. An interrupted provider request is deliberately not automatically repeated. Test live routing with your own consented numbers first.

## Data and recovery

- Dexie writes the item and its sync job in the same transaction. The app drains jobs in order on unlock, reconnect, foreground and periodic refresh while open. Keep it open for sync. No background execution is guaranteed when Android closes it. Replays reuse stable IDs. Attendance uses worker ID plus date. For edits on two devices, the last update received wins. Sync before switching devices.
- Atlas is the live cloud copy. Keep independent exports for recovery. With MongoDB Database Tools installed and your current IP allowed, run `mongodump --uri="$env:MONGODB_URI" --archive=mixture.archive.gz --gzip` in a private folder outside the repository. Store encrypted copies away from the phone and periodically test restoration to a separate database. Never clear browser storage or change production domains with pending changes.
- The four-digit PIN gates the UI. A 30-day JWT is wrapped locally using a PIN-derived key. Offline unlock can continue with the cached session until an online refresh requires a new login. The local ledger itself is readable to someone with browser storage access. Use an Android screen lock and a trusted laptop profile. Online PIN throttling is per running service instance. For a lost device rotate both the PIN and JWT secret and revoke device access. Remote rotation cannot erase an offline device.

## Local development and checks

Install JDK 17, Maven 3.9+, Node 20.19+ or 22.12+, and a running local MongoDB. Run the following in PowerShell. Example env files are references. Spring reads process variables directly.

```powershell
git clone https://github.com/abhishekaarav/mixture-machine-app.git
Set-Location mixture-machine-app/backend
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/mixture"
$env:APP_LOGIN_PIN = Read-Host "Four digits"
$env:JWT_SECRET = node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5173,http://localhost:4173"
mvn clean compile
mvn test
mvn spring-boot:run
```

In another terminal from the repository root, run the commands below. Use preview for the service worker.

```powershell
Set-Location frontend
Copy-Item .env.example .env.local
npm ci
npm test
npm run build
npm run preview
```

For an automated offline browser test, start the API on `PORT=18128` with a disposable empty database, no messaging keys, and `CORS_ALLOWED_ORIGINS=http://127.0.0.1:4173`. Stop any preview server. In the frontend terminal set `$env:VITE_API_BASE_URL="http://127.0.0.1:18128/api"`, `$env:CHROME_PATH` to the Chrome executable, and `$env:TEST_PIN` to that server's PIN. Run `npm run build` followed by `npm run test:offline`. This test creates synthetic records and queues a mock broadcast.
