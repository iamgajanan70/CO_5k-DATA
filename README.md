# 🎓 CO-6k: Computer Engineering Enrollment Portal & Mock API Forge Sandbox

An elegant, robust, full-stack Academic Registry simulation & sandbox engine tailored for the **Computer Engineering (CO) Department**. CO-6k offers an offline-first interactive student management directory and a professional API Forge suite that allows developers to design, generate, mock, and test RESTful API endpoints with simulated latency, security layers, analytics, and custom webhooks.

---

## 🌟 Key Capabilities & Features

### 📋 1. Interactive Student Directory & Roster
- **Pre-Loaded Cohort Database:** Fully curated data matching true Computer Engineering academic profiles, enrollment codes, contact timelines, and custom technical engineering hobbies.
- **Intuitive Directory Controls:** Search, filter by gender/course, or perform live inline edits and insertions.
- **Persistent Data Storage:** Automatic localized JSON state tracking for all directory changes.

### ⚡ 2. Custom Endpoint Builder (Mock API Forge)
- **Granular Protocol Control:** Register endpoints instantly using any HTTP Verb: `GET`, `POST`, `PUT`, `PATCH`, or `DELETE`.
- **Dynamic Latency Simulator:** Define simulated processing lags from `0ms` (instant) up to `5000ms` (heavy load simulating degraded servers) to test front-end loader resilience.
- **Secured Authentication Guards:** Option to shield individual mock routes using custom authorization keys (e.g., `Authorization: Bearer sk_co_6k_secret`) to test edge access restrictions.
- **Interactive JSON Schema Editors:** Code custom mock payloads with immediate validation checking.

### 🧠 3. Natural Language API Generator (Gemini-Powered)
- **Natural Language Blueprinting:** Simply write your ideal sandbox scenario (e.g. `"Academic course list of semesters containing 5 course modules"`) and let the server design and register it instantly.
- **Automatic Synthetic Datasets:** Generates logical schemas, realistic student properties, and descriptive Swagger/OpenAPI documentation formats automatically.

### 🔬 4. Live Sandbox Playground
- **Headless Client Simulator:** Query any of your custom simulated routes or student endpoints directly inside an interactive cockpit.
- **Visual Inspector Panels:** Inspect outbound query request payloads, return status codes, HTTP delay times, response header formats, and raw output bodies.
- **Automated Code Generator:** Get cut-and-paste code integrations instantly in classic formats: `curl`, `fetch (JavaScript)`, `axios`, and Python `requests`.

### 📊 5. Real-Time Analytics & Live Request Log
- **Visual Chart Suite:** Monitor load distributions via responsive dashboards mapping query success counts, mock latency rates, and chaos/fail rates.
- **Inspectable Traffic Logs:** A live terminal trace of incoming connections showing route patterns, active method structures, IP footprints, and raw response details.

### 📡 6. Webhooks & Academic Register Outbox
- **Custom Listener Registry:** Hook up external webhooks and trigger notifications on academic roster updates.
- **Live Stream Terminal:** Monitor dispatched payloads, transaction records, and event alerts in real-time.

---

## 🛠️ Performance & JMeter Stress Testing Integration

When conducting heavy performance load tests using testing suites like **Apache JMeter**, development cloud sandboxes are protected by integrated cookie check mechanisms to avoid server exploitation by automatic scrapers. 

Here are the two ways to perform successful integration tests:

### Method A: Bypassing Security with Session Headers
Point your JMeter Thread Group to the cloud-hosted environment by passing active browser session cookies directly:
1. Open your live app sandbox portal in a web browser.
2. Open developer tools (<kbd>F12</kbd> or right-click $\rightarrow$ Inspect).
3. Under the **Application** or **Storage** tab, click **Cookies** and locate the value of the `__SECURE-aistudio-session` key.
4. In your JMeter Test Plan, right-click your Thread Group $\rightarrow$ **Add** $\rightarrow$ **Config Element** $\rightarrow$ **HTTP Cookie Manager**.
5. Add a cookie entry named `__SECURE-aistudio-session` and paste your copied value.

### Method B: Running Offline Locally (Best Practice)
For zero internet latency, rate limits, or security filters, test fully offline:
```bash
# 1. Export or clone the repository to your machine.
# 2. Install native dependencies
npm install

# 3. Boot the local server
npm run dev
```
Once active, map your JMeter HTTP samplers directly to your zero-cloud network loop:
`http://localhost:3000/api/mock/co-6k/students`

---

## 🏗️ Technical Architecture Details

The application is engineered as a robust full-stack solution running on modern web standards:

- **Frontend:** React 18 with Vite, paired with high-performance responsive panels crafted using **Tailwind CSS**.
- **Interactive Dashboards:** Visual reporting indicators using customized **Lucide React** icon pairings.
- **Backend Core:** High-speed server running on Node.js using **Express**, designed to handle dynamic routing tables, proxy integrations, and mock database operations.
- **Data Core:** File-based lightweight storage Engine (`/data/db.json`) enabling immediate reading, writing, and updates in milliseconds.
- **Production Packager:** Bundled using `vite` and compiled for Node environments with optimized code tree-shaking.

---

## 🚀 Setting Up & Deploying to Your GitHub Repository

Ensure a clean transition to your personal production GitHub repository with the following sequence:

### 1. Initialize Git in Your Codebase
If you are exporting this project directly to your local workspace, initialize the folder structure:
```bash
git init
git add .
git commit -m "feat: initial commit of CO-6k Academic Sandbox Gateway"
```

### 2. Connect Your Remote GitHub Repository
Create a new blank repository under your GitHub account, copy the repository URI, and assign it inside your local project:
```bash
git branch -M main
git remote add origin https://github.com/YOUR_ACCOUNT/co-6k-academic-sandbox.git
git push -u origin main
```

### 3. Production Compilation & Run
For simple, fast deployment setups:
```bash
# Build production client bundles & server bundle
npm run build

# Boot the integrated web server
npm run start
```
Your application will bind to port `3000` and start serving the full-stack portal.

---

## 📂 Project Workspace Files

- `/src/App.tsx` - Main applet controller, routing manager, and active layout states.
- `/src/components/DirectoryView.tsx` - Handles the pre-loaded Computer Engineering students dataset and directory.
- `/src/components/DocsView.tsx` - Features copy-paste code integration snippets and performance-testing instructions.
- `/src/components/SettingsView.tsx` - Management console for credentials, secret credentials keys, and database resets.
- `/server.ts` - Express middleware controller handling dynamic custom mock routes and webhooks natively.

---

🇺🇲 **Computer Engineering (CO) Department** — Innovation. Excellence. Security.
