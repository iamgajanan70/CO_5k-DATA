# 🚀 Full-Stack Deployment Guide: CO-6k Core Registry

This guide explains step-by-step how to deploy your **CO-6k Core Registry & API Sandbox Forge** to production. It covers deploying to **Vercel** (vibe-fast serverless) and **Render / Railway** (for fully-persistent, server-backed read/write operations).

---

## 💾 Section 1: Your Original Cohort Dataset (`db.json`)

To ensure your student directory and custom API schemas deploy with **all official Computer Engineering data intact**, make sure your local repository contains the `/data/db.json` file. Here is the seed database content structure that drives your app off-the-fly:

```json
{
  "students": [
    {
      "id": "co_stu_24511990111",
      "enrollNo": "24511990111",
      "name": "Arjun Sharma",
      "gender": "Male",
      "course": "B.E. Computer Engineering",
      "hobby": "Reverse engineering firmware and programming IoT microcontrollers.",
      "contact": "arjun.sharma@co-gate.edu",
      "addedAt": "2026-06-21T06:00:00.000Z"
    },
    {
      "id": "co_stu_24511990112",
      "enrollNo": "24511990112",
      "name": "Priya Patel",
      "gender": "Female",
      "course": "B.E. Computer Engineering",
      "hobby": "Designing low-latency deep neural nets and compiling custom Kernels.",
      "contact": "priya.patel@co-gate.edu",
      "addedAt": "2026-06-21T06:15:00.000Z"
    },
    {
      "id": "co_stu_24511990113",
      "enrollNo": "24511990113",
      "name": "Kabir Mehta",
      "gender": "Male",
      "course": "B.E. Computer Engineering",
      "hobby": "Drafting zero-knowledge cryptographic smart contracts.",
      "contact": "kabir.mehta@co-gate.edu",
      "addedAt": "2026-06-21T06:30:00.000Z"
    },
    {
      "id": "co_stu_24511990114",
      "enrollNo": "24511990114",
      "name": "Ananya Reddy",
      "gender": "Female",
      "course": "B.E. Computer Engineering",
      "hobby": "Automating containerized clusters & deploying active load balancing systems.",
      "contact": "ananya.reddy@co-gate.edu",
      "addedAt": "2026-06-21T06:45:00.000Z"
    }
  ],
  "endpoints": [
    {
      "id": "ep_std_get_list",
      "projectId": "co-6k",
      "name": "Fetch Student Directory List",
      "path": "/api/mock/co-6k/students",
      "method": "GET",
      "responseStatus": 200,
      "delayMs": 0,
      "requiresAuth": false,
      "contentType": "application/json",
      "responseBody": "[\n  {\n    \"enrollNo\": \"24511990111\",\n    \"name\": \"Arjun Sharma\",\n    \"gender\": \"Male\",\n    \"course\": \"B.E. Computer Engineering\"\n  },\n  {\n    \"enrollNo\": \"24511990112\",\n    \"name\": \"Priya Patel\",\n    \"gender\": \"Female\",\n    \"course\": \"B.E. Computer Engineering\"\n  }\n]",
      "description": "Standard REST mock returning structured academic database array profiles of enrolled cohort slots."
    }
  ],
  "logs": [],
  "webhooks": []
}
```

---

## 🌍 Option A: Deploying on Render (Preferred for Write Operations)

Because CO-6k uses an integrated filesystem store (`/data/db.json`) to track newly created endpoints, updated student fields, webhooks, and playground logs, deploying onto a **persistent host** like **Render.com** is highly recommended. Changes made via `PUT`, `POST`, and `DELETE` will stay saved securely.

### Step-by-Step Instructions:

1. **Commit and Push to GitHub:**
   Ensure your latest code is uploaded to your custom GitHub repository:
   ```bash
   git add .
   git commit -m "feat: core portal production readiness"
   git push origin main
   ```

2. **Sign Up / Log In to Render:**
   Go to [Render.com](https://render.com) and link your GitHub account.

3. **Create a New Web Service:**
   - Click the **"New +"** button in the dashboard and select **"Web Service"**.
   - Select your connected GitHub repository from the list.

4. **Configure Your Build Settings:**
   Fill in the form with these exact settings so Render knows how to bundle and serve the app:
   - **Language / Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`

5. **Expose Environment Settings (Optional):**
   - Head to the **Environment** tab inside your Render project settings and add:
     - `NODE_ENV` = `production`
     - `GEMINI_API_KEY` = *(Your personal Google AI Studio developer secret key)*

6. **Deploy:**
   Click **"Deploy Web Service"**. Render will pull your codebase, compile the React and Express assets, and go live online instantly with a free `https://your-app.onrender.com` subdomain!

---

## ⚡ Option B: Deploying on Vercel (Fast & Serverless)

Vercel is static-first and highly serverless. It builds fast and has premium CDN performance. 

> [!WARNING]
> **Serverless Limitation:** Because Vercel functions are stateless and ephemeral, your `POST`, `PUT`, and `DELETE` events (e.g. creating metadata schemas or custom students) will execute in-memory, but **will automatically reset back to the default `db.json` dataset** when Vercel reboots or scales down the serverless container.

To configure Vercel, we run the frontend as static files and the routes as an Express function endpoint inside `/api`. We have included a pre-configured `vercel.json` descriptor configuration in the root directory.

### Step-by-Step Instructions:

1. **Install Vercel CLI (Optional but helpful):**
   ```bash
   npm install -g vercel
   ```

2. **Initiate the Deploy Sequence:**
   Login and run the deploy sequence from your main directory path:
   ```bash
   vercel
   ```
   - *Select "Yes" to link to your project.*
   - *Proceed with default deployment directory questions.*

3. **Deploying on Vercel Dashboard (Without CLI):**
   - Go to [Vercel.com](https://vercel.com) and link your GitHub account.
   - Click **"Add New"** $\rightarrow$ **"Project"** and import your repository.
   - Expand the **Build and Development Settings**:
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`
     - **Install Command:** `npm install`
   - Click **"Deploy"**. Vercel will process and route your web resources automatically.

---

## 🎓 Verifying Your Fresh Live Deployment

Once the deploy completes successfully:
1. Open your live custom URL (e.g., `https://co-6k-portal.render.com`).
2. Go to the the **Playground** tab to trigger initial mock HTTP operations.
3. Observe how the mock gateway intercepts traffic and logs activities in your real-time performance analytics page!
