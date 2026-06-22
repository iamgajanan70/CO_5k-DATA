import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Database Storage Path
const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Define schema interfaces
interface DBState {
  projects: any[];
  endpoints: any[];
  logs: any[];
  apiKeys: any[];
  webhooks: any[];
  webhookRequests: any[];
}

// Generate out-of-the-box seed data to make the app alive instantly
const defaultDBState: DBState = {
  projects: [
    {
      id: "vdf-computer",
      name: "VDF Computer",
      description: "Computer Engineering (CO) department enrollment directory, candidate rosters, and academic registry mock API console.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  endpoints: [
    {
      id: "ep-students-list-get",
      projectId: "vdf-computer",
      name: "List Enrolled Students",
      description: "Returns the complete roster of Computer Engineering students including enrollment codes, date of birth, and curated academic hobbies.",
      path: "/students",
      method: "GET",
      responseStatus: 200,
      responseDelay: 0,
      isAuthRequired: false,
      errorRate: 0,
      customErrorStatus: 500,
      responseHeaders: [{ key: "Content-Type", value: "application/json" }, { key: "X-Department", value: "Computer Engineering (CO)" }],
      responseBody: JSON.stringify([
        {
          srNo: 1,
          enrollNo: "24511990111",
          name: "ADSUL SANSKAR NANDKUMAR",
          gender: "Male",
          dob: "5/31/2008",
          receiptNo: "EN2415000007",
          confirmedDate: "30/09/2024 10:50:20",
          course: "Computer Engineering(CO)",
          hobby: "Competitive Programming & Tech blogging"
        },
        {
          srNo: 2,
          enrollNo: "24511990112",
          name: "ALANGANEKAR RAHUL HANMANT",
          gender: "Male",
          dob: "1/30/2008",
          receiptNo: "EN2415000009",
          confirmedDate: "30/09/2024 10:50:20",
          course: "Computer Engineering(CO)",
          hobby: "Game Development & retro-synth design"
        },
        {
          srNo: 3,
          enrollNo: "24511990113",
          name: "BAILE OMKAR BHARAT",
          gender: "Male",
          dob: "1/16/2008",
          receiptNo: "EN2415000010",
          confirmedDate: "30/09/2024 10:50:20",
          course: "Computer Engineering(CO)",
          hobby: "Robotics & microcontroller programming"
        }
      ], null, 2),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ep-students-add",
      projectId: "vdf-computer",
      name: "Register New Student",
      description: "Enrolls a student to the Computer Engineering catalog. Supports full dynamic registration records.",
      path: "/students",
      method: "POST",
      responseStatus: 201,
      responseDelay: 0,
      isAuthRequired: false,
      errorRate: 0,
      customErrorStatus: 400,
      responseHeaders: [{ key: "Content-Type", value: "application/json" }],
      responseBody: JSON.stringify({
        status: "success",
        message: "Candidate '{{body.name}}' enrolled successfully under ID: {{body.enrollNo}}.",
        payload: {
          srNo: 67,
          enrollNo: "{{body.enrollNo}}",
          name: "{{body.name}}",
          gender: "{{body.gender}}",
          dob: "{{body.dob}}",
          receiptNo: "{{body.receiptNo}}",
          confirmedDate: "{{timestamp}}",
          course: "Computer Engineering(CO)",
          hobby: "{{body.hobby}}"
        }
      }, null, 2),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ep-students-detail",
      projectId: "vdf-computer",
      name: "Get Student Profile Spec",
      description: "Returns candidate parameters based on custom path enrollment queries.",
      path: "/students/:id",
      method: "GET",
      responseStatus: 200,
      responseDelay: 0,
      isAuthRequired: false,
      errorRate: 0,
      customErrorStatus: 404,
      responseHeaders: [{ key: "Content-Type", value: "application/json" }],
      responseBody: JSON.stringify({
        status: "success",
        matchedEnrollmentId: "{{params.id}}",
        profile: {
          enrollNo: "{{params.id}}",
          name: "Student name queried from database specs",
          course: "Computer Engineering(CO)",
          department: "Computer Engineering Department",
          campusAcademicYear: "2024-2025",
          queriedAt: "{{timestamp}}"
        }
      }, null, 2),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ep-students-update-put",
      projectId: "vdf-computer",
      name: "Replace Student Records (Full)",
      description: "Performs standard PUT operations to replace student registry credentials entirely.",
      path: "/students/:id",
      method: "PUT",
      responseStatus: 200,
      responseDelay: 0,
      isAuthRequired: false,
      errorRate: 0,
      customErrorStatus: 400,
      responseHeaders: [{ key: "Content-Type", value: "application/json" }],
      responseBody: JSON.stringify({
        status: "success",
        message: "Full credential details for student '{{params.id}}' have been replaced fully.",
        updatedFields: {
          name: "{{body.name}}",
          enrollNo: "{{body.enrollNo}}",
          gender: "{{body.gender}}",
          dob: "{{body.dob}}",
          hobby: "{{body.hobby}}",
          receiptNo: "{{body.receiptNo}}"
        },
        timestamp: "{{timestamp}}"
      }, null, 2),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ep-students-modify-patch",
      projectId: "vdf-computer",
      name: "Modify Student Parameters (Partial)",
      description: "Performs partial diagnostic or parameter updates to general student items, like changing their primary hobbies profile.",
      path: "/students/:id",
      method: "PATCH",
      responseStatus: 200,
      responseDelay: 0,
      isAuthRequired: false,
      errorRate: 0,
      customErrorStatus: 400,
      responseHeaders: [{ key: "Content-Type", value: "application/json" }],
      responseBody: JSON.stringify({
        status: "success",
        message: "Student credentials on ID '{{params.id}}' updated partially.",
        patchPayload: "{{body}}",
        timestamp: "{{timestamp}}"
      }, null, 2),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ep-students-delete",
      projectId: "vdf-computer",
      name: "Disenroll Student Record",
      description: "Removes a student enrollment dossier from the dynamic database index by candidate ID key.",
      path: "/students/:id",
      method: "DELETE",
      responseStatus: 200,
      responseDelay: 0,
      isAuthRequired: false,
      errorRate: 0,
      customErrorStatus: 400,
      responseHeaders: [{ key: "Content-Type", value: "application/json" }],
      responseBody: JSON.stringify({
        status: "success",
        message: "Enrollment profile of '{{params.id}}' has been successfully deleted from computer engineering roster.",
        timestamp: "{{timestamp}}"
      }, null, 2),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  logs: [
    {
      id: "log-seed-1",
      projectId: "vdf-computer",
      endpointId: "ep-students-list-get",
      path: "/api/mock/vdf-computer/students",
      method: "GET",
      requestHeaders: { "user-agent": "Mozilla/5.0", "host": "localhost:3000" },
      requestBody: "",
      queryParams: {},
      responseStatus: 200,
      responseTimeMs: 8,
      isErrorSimulated: false,
      timestamp: new Date().toISOString()
    }
  ],
  apiKeys: [
    {
      id: "key-seed-1",
      projectId: "vdf-computer",
      name: "CO Registry SecKey",
      key: "sk_vdf_computer_co_secret",
      isEnabled: true,
      createdAt: new Date().toISOString()
    }
  ],
  webhooks: [
    {
      id: "student-sync-webhook",
      name: "Academic Registrar Synchronizer",
      createdAt: new Date().toISOString()
    }
  ],
  webhookRequests: [
    {
      id: "we-seed-1",
      webhookId: "student-sync-webhook",
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        academicYear: "2024-2025",
        classRepresentative: "BIRADAR ADITYA",
        totalStudentsRegistered: 66,
        syncEvent: "INSTITUTE_CONFIRMED_ENROLLMENT_BATCH"
      }, null, 2),
      queryParams: {},
      timestamp: new Date().toISOString()
    }
  ]
};

// Ensure direct database existence and readability
function readDB(): DBState {
  try {
    const parentDir = path.dirname(DB_PATH);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultDBState, null, 2));
      return defaultDBState;
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database:", err);
    return defaultDBState;
  }
}

function writeDB(state: DBState) {
  try {
    const parentDir = path.dirname(DB_PATH);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch (err) {
    console.error("Error updating database file:", err);
  }
}

// Global variable in case writes should be cached
let dbState = readDB();

// Setup server-side Gemini SDK configuration
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  aiClient = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}

// Mock User Session System
let currentProfile = {
  id: "dev-default",
  email: "someonespecial522@gmail.com",
  username: "ForgeArchitect",
  avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
  createdAt: new Date().toISOString()
};

// Interpolation Engine to make endpoints dynamic
function interpolateMockResponse(template: string, matchParams: Record<string, string>, queryParams: Record<string, any>, reqHeaders: Record<string, any>, reqBody: any): string {
  let output = template;

  // Insert standard params: {{params.id}}
  Object.entries(matchParams).forEach(([key, val]) => {
    const placeholder = new RegExp(`{{\\s*params\\.${key}\\s*}}`, "g");
    output = output.replace(placeholder, val);
  });

  // Insert query: {{query.ref}}
  Object.entries(queryParams).forEach(([key, val]) => {
    const placeholder = new RegExp(`{{\\s*query\\.${key}\\s*}}`, "g");
    output = output.replace(placeholder, String(val));
  });

  // Insert header: {{headers.auth}}
  Object.entries(reqHeaders).forEach(([key, val]) => {
    const placeholder = new RegExp(`{{\\s*headers\\.${key.toLowerCase()}\\s*}}`, "g");
    output = output.replace(placeholder, String(val));
  });

  // Insert body parameters: {{body.name}}
  if (reqBody && typeof reqBody === "object") {
    const traverseObject = (obj: any, prefix: string) => {
      Object.entries(obj).forEach(([key, val]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (val && typeof val === "object" && !Array.isArray(val)) {
          traverseObject(val, fullKey);
        } else {
          const placeholder = new RegExp(`{{\\s*body\\.${fullKey}\\s*}}`, "g");
          output = output.replace(placeholder, Array.isArray(val) ? JSON.stringify(val) : String(val));
        }
      });
    };
    traverseObject(reqBody, "");
  }

  // General helpers: {{timestamp}} or {{randomId}}
  output = output.replace(/{{\s*timestamp\s*}}/g, new Date().toISOString());
  output = output.replace(/{{\s*randomId\s*}}/g, () => Math.floor(Math.random() * 1000000).toString());

  return output;
}

// Matching dynamic path templates like "/products/:id" to incoming route "/products/42"
function matchDynamicPath(registeredPath: string, testPath: string) {
  // Clean paths
  const regParts = registeredPath.split("/").filter(Boolean);
  const testParts = testPath.split("/").filter(Boolean);

  if (regParts.length !== testParts.length) return null;

  const params: Record<string, string> = {};

  for (let i = 0; i < regParts.length; i++) {
    if (regParts[i].startsWith(":")) {
      const paramName = regParts[i].slice(1);
      params[paramName] = testParts[i];
    } else if (regParts[i] !== testParts[i]) {
      return null;
    }
  }

  return params;
}

function normalizePath(epPath: string, projectId: string): string {
  let formatted = epPath.trim();

  // 1. Strip query parameters if they are in the path
  if (formatted.includes("?")) {
    formatted = formatted.split("?")[0];
  }

  // 2. Ensure leading slash
  if (!formatted.startsWith("/")) {
    formatted = "/" + formatted;
  }

  // 3. Remove trailing slash if length > 1
  if (formatted.endsWith("/") && formatted.length > 1) {
    formatted = formatted.substring(0, formatted.length - 1);
  }

  // 4. Strip /api/mock/:projectId prefix if pasted by the developer
  const prefix = `/api/mock/${projectId}`;
  if (formatted.startsWith(prefix)) {
    formatted = formatted.substring(prefix.length);
  } else if (formatted.startsWith("/api/mock/")) {
    const parts = formatted.split("/api/mock/");
    const afterMock = parts[1] || "";
    const relativeParts = afterMock.split("/");
    if (relativeParts[0] === projectId) {
      formatted = "/" + relativeParts.slice(1).join("/");
    } else {
      formatted = "/" + afterMock;
    }
  }

  // Final check: if we somehow ended up empty or with double slashes, clean it
  if (!formatted.startsWith("/")) {
    formatted = "/" + formatted;
  }
  formatted = formatted.replace(/\/+/g, "/");
  if (formatted.endsWith("/") && formatted.length > 1) {
    formatted = formatted.substring(0, formatted.length - 1);
  }

  return formatted;
}

// ----------------------------------------------------
// DYNAMIC MOCK API HOSTING ENGINE
// Matches path, delay, authentication headers, and outputs response
// Route: /api/mock/:projectId/*
// ----------------------------------------------------
app.all("/api/mock/:projectId/*", (req, res) => {
  const { projectId } = req.params;
  
  // Extract remaining relative path
  const prefix = `/api/mock/${projectId}`;
  const relativePath = req.path.substring(prefix.length);

  const db = readDB();

  // Find endpoints matching this project, method and path template
  const projectEndpoints = db.endpoints.filter((ep) => ep.projectId === projectId);
  
  let matchedEndpoint: any = null;
  let pathParams: Record<string, string> = {};

  for (const ep of projectEndpoints) {
    if (ep.method !== req.method) continue;

    // Check exact path match
    if (ep.path === relativePath) {
      matchedEndpoint = ep;
      break;
    }

    // Check dynamic path matching (like :id)
    const params = matchDynamicPath(ep.path, relativePath);
    if (params) {
      matchedEndpoint = ep;
      pathParams = params;
      break;
    }
  }

  if (!matchedEndpoint) {
    return res.status(404).json({
      error: "Endpoint not found",
      message: `No Mock Forge endpoint defined matching ${req.method} "${relativePath}" inside project "${projectId}".`,
      availableEndpoints: projectEndpoints.map((ep) => `${ep.method} ${ep.path}`)
    });
  }

  const startTime = Date.now();

  // AUTHENTICATION CHECK
  if (matchedEndpoint.isAuthRequired) {
    const authHeader = req.headers["authorization"];
    const customHeader = req.headers["x-api-key"];
    let token = "";

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    } else if (customHeader) {
      token = customHeader as string;
    }

    const projectKeys = db.apiKeys.filter((ak) => ak.projectId === projectId && ak.isEnabled);
    const keyMatched = projectKeys.find((ak) => ak.key === token);

    if (!keyMatched) {
      // Record failed auth log
      const responseTime = Date.now() - startTime;
      const failedLog = {
        id: "log_" + Math.random().toString(36).substring(2, 11),
        projectId,
        endpointId: matchedEndpoint.id,
        path: req.originalUrl,
        method: req.method,
        requestHeaders: Object.entries(req.headers).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        requestBody: typeof req.body === "string" ? req.body : JSON.stringify(req.body),
        queryParams: Object.entries(req.query).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        responseStatus: 401,
        responseTimeMs: responseTime,
        isErrorSimulated: false,
        timestamp: new Date().toISOString()
      };
      
      db.logs.unshift(failedLog);
      writeDB(db);

      return res.status(401).json({
        error: "401 Unauthorized",
        message: "Endpoint requires authentication. Please provide a valid 'Authorization: Bearer sk_mock_...' or 'X-API-Key' matching this project's enabled API keys."
      });
    }
  }

  // ERROR RATE SIMULATION
  const errorTriggered = matchedEndpoint.errorRate > 0 && (Math.random() * 100) < matchedEndpoint.errorRate;

  // DELAY SIMULATION
  const delay = matchedEndpoint.responseDelay || 0;

  setTimeout(() => {
    const responseTime = Date.now() - startTime;

    if (errorTriggered) {
      const errorStatus = matchedEndpoint.customErrorStatus || 500;
      
      // Save log in db
      const responseBody = JSON.stringify({
        error: `Simulated Error (${errorStatus})`,
        message: `This failure was generated by pixelpetals due to a custom defined ${matchedEndpoint.errorRate}% error probability.`,
        timestamp: new Date().toISOString()
      });

      const errorLog = {
        id: "log_" + Math.random().toString(36).substring(2, 11),
        projectId,
        endpointId: matchedEndpoint.id,
        path: req.originalUrl,
        method: req.method,
        requestHeaders: Object.entries(req.headers).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        requestBody: typeof req.body === "string" ? req.body : JSON.stringify(req.body),
        queryParams: Object.entries(req.query).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        responseStatus: errorStatus,
        responseTimeMs: responseTime,
        isErrorSimulated: true,
        timestamp: new Date().toISOString()
      };

      db.logs.unshift(errorLog);
      writeDB(db);

      res.status(errorStatus);
      res.setHeader("Content-Type", "application/json");
      return res.send(responseBody);
    }

    // Normal Processing
    let responseBody = matchedEndpoint.responseBody;
    
    if (pathParams.id) {
      try {
        const listEp = db.endpoints.find((e: any) => e.path === "/students" && e.method === "GET");
        if (listEp) {
          const studentsArray = JSON.parse(listEp.responseBody);
          if (Array.isArray(studentsArray)) {
            const matchedStudent = studentsArray.find((s: any) => s.enrollNo === pathParams.id || String(s.srNo) === pathParams.id);
            if (matchedStudent) {
              responseBody = JSON.stringify(matchedStudent, null, 2);
            }
          }
        }
      } catch (err) {
        console.error("Dynamic student detection error:", err);
      }
    }

    if (responseBody === matchedEndpoint.responseBody) {
      // Process interpolation
      try {
        responseBody = interpolateMockResponse(
          responseBody,
          pathParams,
          req.query,
          req.headers,
          req.body
        );
      } catch (e) {
        console.error("Interpolation error:", e);
      }
    }

    // Set Custom Headers
    if (matchedEndpoint.responseHeaders && Array.isArray(matchedEndpoint.responseHeaders)) {
      matchedEndpoint.responseHeaders.forEach((hdr: any) => {
        if (hdr.key && hdr.value) res.setHeader(hdr.key, hdr.value);
      });
    }

    // Fallback Content-Type if omitted
    if (!res.getHeader("Content-Type")) {
      res.setHeader("Content-Type", "application/json");
    }

    // Save request log
    const successLog = {
      id: "log_" + Math.random().toString(36).substring(2, 11),
      projectId,
      endpointId: matchedEndpoint.id,
      path: req.originalUrl,
      method: req.method,
      requestHeaders: Object.entries(req.headers).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
      requestBody: typeof req.body === "string" ? req.body : JSON.stringify(req.body),
      queryParams: Object.entries(req.query).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
      responseStatus: matchedEndpoint.responseStatus,
      responseTimeMs: responseTime,
      isErrorSimulated: false,
      timestamp: new Date().toISOString()
    };

    db.logs.unshift(successLog);
    // Maintain maximum log limit (e.g., 200 logs per workspace)
    if (db.logs.length > 250) {
      db.logs = db.logs.slice(0, 250);
    }
    writeDB(db);

    res.status(matchedEndpoint.responseStatus || 200);
    res.send(responseBody);
  }, delay);
});

// ----------------------------------------------------
// WEBHOOKS INSPECTOR ENDPOINT
// Listens for external payload at: /api/webhooks/:webhookId/*
// ----------------------------------------------------
app.all("/api/webhooks/:webhookId*", (req, res) => {
  const webhookId = (req.params as any).webhookId || req.params["webhookId*"] || "";

  const db = readDB();

  // Verify webhooks bucket exists
  const bucketExists = db.webhooks.some((w) => w.id === webhookId);
  if (!bucketExists) {
    // Auto-create bucket to be frictionless
    db.webhooks.push({
      id: webhookId,
      name: `Auto-Created (${webhookId})`,
      createdAt: new Date().toISOString()
    });
  }

  // Record incoming request
  const newRequest = {
    id: "whreq_" + Math.random().toString(36).substring(2, 11),
    webhookId: webhookId,
    method: req.method,
    headers: Object.entries(req.headers).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
    body: typeof req.body === "string" ? req.body : JSON.stringify(req.body, null, 2),
    queryParams: Object.entries(req.query).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
    timestamp: new Date().toISOString(),
    ipAddress: req.ip
  };

  db.webhookRequests.unshift(newRequest);
  // Cap requests
  if (db.webhookRequests.length > 100) {
    db.webhookRequests = db.webhookRequests.slice(0, 100);
  }
  writeDB(db);

  res.status(200).json({
    status: "received",
    message: "Request successfully inspected and saved inside pixelpetals.",
    inspectorUrl: `/webhooks/${webhookId}`
  });
});


// ----------------------------------------------------
// PLATFORM ADMINISTRATION API ROUTES (FOR THE CORE DASHBOARD)
// ----------------------------------------------------

// GET core user profile
app.get("/api/auth/profile", (req, res) => {
  res.json(currentProfile);
});

// UPDATE user profile
app.post("/api/auth/profile", (req, res) => {
  const { email, username } = req.body;
  
  if (email) currentProfile.email = email;
  if (username) currentProfile.username = username;

  res.json(currentProfile);
});

// Projects API
app.get("/api/projects", (req, res) => {
  const db = readDB();
  res.json(db.projects);
});

app.post("/api/projects", (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: "Project name is required" });

  const db = readDB();
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "project-" + Date.now();
  
  if (db.projects.some((p) => p.id === id)) {
    return res.status(400).json({ error: "A project with this generated ID already exists. Try another name." });
  }

  const newProject = {
    id,
    name,
    description: description || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.projects.push(newProject);
  writeDB(db);
  res.json(newProject);
});

app.put("/api/projects/:id", (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const db = readDB();
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(444).json({ error: "Project not found" });

  db.projects[idx].name = name || db.projects[idx].name;
  db.projects[idx].description = description || db.projects[idx].description;
  db.projects[idx].updatedAt = new Date().toISOString();

  writeDB(db);
  res.json(db.projects[idx]);
});

app.delete("/api/projects/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();

  db.projects = db.projects.filter((p) => p.id !== id);
  db.endpoints = db.endpoints.filter((ep) => ep.projectId !== id);
  db.logs = db.logs.filter((log) => log.projectId !== id);
  db.apiKeys = db.apiKeys.filter((ak) => ak.projectId !== id);

  writeDB(db);
  res.json({ success: true, message: `Project ${id} and all related configurations deleted.` });
});


// Endpoints API
app.get("/api/endpoints/:projectId", (req, res) => {
  const { projectId } = req.params;
  const db = readDB();
  res.json(db.endpoints.filter((ep) => ep.projectId === projectId));
});

app.post("/api/endpoints", (req, res) => {
  const { projectId, name, description, path: epPath, method, responseStatus, responseDelay, responseBody, responseHeaders, isAuthRequired, errorRate, customErrorStatus } = req.body;
  
  if (!projectId || !epPath || !method) {
    return res.status(400).json({ error: "projectId, path, and method are required" });
  }

  const db = readDB();
  
  // Format path using normalizePath helper
  const formattedPath = normalizePath(epPath, projectId);

  // Check unique constraints for method + path inside project
  const duplicate = db.endpoints.find((ep) => ep.projectId === projectId && ep.method === method && ep.path === formattedPath);
  if (duplicate) {
    return res.status(400).json({ error: `An endpoint with method ${method} and path "${formattedPath}" already exists in this project.` });
  }

  const newEndpoint = {
    id: "ep_" + Math.random().toString(36).substring(2, 11),
    projectId,
    name: name || `${method} ${formattedPath}`,
    description: description || "",
    path: formattedPath,
    method,
    responseStatus: Number(responseStatus) || 200,
    responseDelay: Number(responseDelay) || 0,
    responseBody: responseBody || "{}",
    responseHeaders: responseHeaders || [{ key: "Content-Type", value: "application/json" }],
    isAuthRequired: !!isAuthRequired,
    errorRate: Number(errorRate) || 0,
    customErrorStatus: Number(customErrorStatus) || 500,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.endpoints.push(newEndpoint);
  writeDB(db);
  res.json(newEndpoint);
});

app.put("/api/endpoints/:id", (req, res) => {
  const { id } = req.params;
  const { name, description, path: epPath, method, responseStatus, responseDelay, responseBody, responseHeaders, isAuthRequired, errorRate, customErrorStatus } = req.body;

  const db = readDB();
  const idx = db.endpoints.findIndex((ep) => ep.id === id);
  if (idx === -1) return res.status(404).json({ error: "Endpoint not found" });

  const projectId = db.endpoints[idx].projectId;
  const formattedPath = normalizePath(epPath || db.endpoints[idx].path, projectId);

  // Check uniqueness if path/method changed
  const checkDuplicate = db.endpoints.find((ep) => ep.id !== id && ep.projectId === projectId && ep.method === method && ep.path === formattedPath);
  if (checkDuplicate) {
    return res.status(400).json({ error: `An endpoint with method ${method} and path "${formattedPath}" already exists.` });
  }

  db.endpoints[idx] = {
    ...db.endpoints[idx],
    name: name || db.endpoints[idx].name,
    description: description || db.endpoints[idx].description,
    path: formattedPath,
    method: method || db.endpoints[idx].method,
    responseStatus: responseStatus !== undefined ? Number(responseStatus) : db.endpoints[idx].responseStatus,
    responseDelay: responseDelay !== undefined ? Number(responseDelay) : db.endpoints[idx].responseDelay,
    responseBody: responseBody !== undefined ? responseBody : db.endpoints[idx].responseBody,
    responseHeaders: responseHeaders || db.endpoints[idx].responseHeaders,
    isAuthRequired: isAuthRequired !== undefined ? !!isAuthRequired : db.endpoints[idx].isAuthRequired,
    errorRate: errorRate !== undefined ? Number(errorRate) : db.endpoints[idx].errorRate,
    customErrorStatus: customErrorStatus !== undefined ? Number(customErrorStatus) : db.endpoints[idx].customErrorStatus,
    updatedAt: new Date().toISOString()
  };

  writeDB(db);
  res.json(db.endpoints[idx]);
});

app.delete("/api/endpoints/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();

  db.endpoints = db.endpoints.filter((ep) => ep.id !== id);
  writeDB(db);
  res.json({ success: true, message: `Endpoint ${id} successfully deleted.` });
});


// API Keys management
app.get("/api/keys/:projectId", (req, res) => {
  const { projectId } = req.params;
  const db = readDB();
  res.json(db.apiKeys.filter((ak) => ak.projectId === projectId));
});

app.post("/api/keys", (req, res) => {
  const { projectId, name } = req.body;
  if (!projectId || !name) return res.status(400).json({ error: "projectId and name are required" });

  const randomString = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  const secretKey = `sk_forge_${projectId.replace(/[^a-z0-9]/g, "_")}_${randomString.substring(0, 16)}`;

  const db = readDB();
  const newApiKey = {
    id: "key_" + Math.random().toString(36).substring(2, 11),
    projectId,
    name,
    key: secretKey,
    isEnabled: true,
    createdAt: new Date().toISOString()
  };

  db.apiKeys.push(newApiKey);
  writeDB(db);
  res.json(newApiKey);
});

app.put("/api/keys/:id/toggle", (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const idx = db.apiKeys.findIndex((ak) => ak.id === id);
  if (idx === -1) return res.status(404).json({ error: "API Key not found" });

  db.apiKeys[idx].isEnabled = !db.apiKeys[idx].isEnabled;
  writeDB(db);
  res.json(db.apiKeys[idx]);
});

app.delete("/api/keys/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();

  db.apiKeys = db.apiKeys.filter((ak) => ak.id !== id);
  writeDB(db);
  res.json({ success: true });
});


// Request Logs retrieval
app.get("/api/logs/:projectId", (req, res) => {
  const { projectId } = req.params;
  const db = readDB();
  res.json(db.logs.filter((log) => log.projectId === projectId));
});

app.delete("/api/logs/:projectId", (req, res) => {
  const { projectId } = req.params;
  const db = readDB();

  db.logs = db.logs.filter((log) => log.projectId !== projectId);
  writeDB(db);
  res.json({ success: true });
});


// Webhooks API
app.get("/api/webhooks", (req, res) => {
  const db = readDB();
  res.json(db.webhooks);
});

app.post("/api/webhooks", (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Webhook bucket name required" });

  const id = "wh_" + Math.random().toString(36).substring(2, 7) + "_" + name.toLowerCase().replace(/[^a-z0-9]/g, "-").substring(0, 10);
  const db = readDB();

  const newWebhook = {
    id,
    name,
    createdAt: new Date().toISOString()
  };

  db.webhooks.push(newWebhook);
  writeDB(db);
  res.json(newWebhook);
});

app.get("/api/webhooks/:webhookId/requests", (req, res) => {
  const { webhookId } = req.params;
  const db = readDB();
  res.json(db.webhookRequests.filter((wr) => wr.webhookId === webhookId));
});

app.delete("/api/webhooks/:webhookId/clear", (req, res) => {
  const { webhookId } = req.params;
  const db = readDB();

  db.webhookRequests = db.webhookRequests.filter((wr) => wr.webhookId !== webhookId);
  writeDB(db);
  res.json({ success: true });
});

app.delete("/api/webhooks/:webhookId", (req, res) => {
  const { webhookId } = req.params;
  const db = readDB();

  db.webhooks = db.webhooks.filter((w) => w.id !== webhookId);
  db.webhookRequests = db.webhookRequests.filter((wr) => wr.webhookId !== webhookId);
  writeDB(db);
  res.json({ success: true });
});


// ----------------------------------------------------
// AI GENERATION: GEMINI INTEGRATION
// Calls server-side Gemini 2.5/3.5 Pro to design complete REST structure at once!
// ----------------------------------------------------
app.post("/api/ai/generate", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Generating AI requires a user prompt." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: "API Key Not Found",
      message: "Server requires process.env.GEMINI_API_KEY. Connect your system API key via the Settings panel or .env.example."
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: { "User-Agent": "aistudio-build" }
      }
    });

    // Requesting structured YAML OpenAPI doc + endpoints list in deep detail
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Create and model a high-quality fully functional REST API system for the developer prompt: "${prompt}".
Provide highly realistic placeholder mock JSON responses, appropriate HTTP standard methods, description headers, and return a clean OpenAPI specification.`,
      config: {
        systemInstruction: "You are an expert server architect design assistant. Return a complete modeled system of endpoints inside a JSON layout following the schema. Verify that endpoints contain genuine mock records (like 3-5 rows of rich entries) inside the JSON responseBody string. Ensure that the paths include standard GET (collection), GET /:id (detail), POST, and DELETE actions.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "Executive summary explaining this generated API suite."
            },
            endpoints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Clear descriptive name for this route" },
                  path: { type: Type.STRING, description: "Relative address path starting with / e.g. /posts or /posts/:id" },
                  method: { type: Type.STRING, description: "GET, POST, PUT, DELETE, PATCH" },
                  responseStatus: { type: Type.INTEGER, description: "Standard success HTTP Code e.g. 200 or 201" },
                  responseBody: { type: Type.STRING, description: "Beautified mock JSON string enclosing the array or object items" },
                  description: { type: Type.STRING, description: "Short description detailing user usage" }
                },
                required: ["name", "path", "method", "responseStatus", "responseBody", "description"]
              }
            },
            openApiDoc: {
              type: Type.STRING,
              description: "A beautiful, complete valid OpenAPI 3.0.0 documentation string in YAML format detailing the generated resource schema and routes."
            }
          },
          required: ["summary", "endpoints", "openApiDoc"]
        }
      }
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No data returned from Gemini response generator.");
    }

    const aiPayload = JSON.parse(textResult.trim());
    return res.json(aiPayload);

  } catch (err: any) {
    console.error("AI Generation error:", err);
    return res.status(500).json({
      error: "Gemini AI generation failed",
      message: err.message || "An atypical response error occurred during AI modeling."
    });
  }
});


// ----------------------------------------------------
// DIRECT MOCK ENDPOINT MATCHERS AT ROOT LEVEL
// Automatically intercepts incoming root paths like /students or /students/:id
// and redirects or processes them directly as JSON to bypass Vite's HTML fallback!
// ----------------------------------------------------
app.all("*", (req, res, next) => {
  // If requesting internal APIs, skip to next handlers
  if (req.path.startsWith("/api/")) {
    return next();
  }

  // If requesting static assets or code files (ends with extension), skip to next
  if (/\.(js|css|html|png|jpg|jpeg|gif|svg|ico|json|map|woff|woff2|ttf)$/i.test(req.path)) {
    return next();
  }

  // Bypass root web application dashboard
  if (req.path === "/") {
    return next();
  }

  const db = readDB();

  // Look for any endpoint matching this path
  let matchedEndpoint: any = null;
  let matchedProjectId = "";
  let pathParams: Record<string, string> = {};

  for (const ep of db.endpoints) {
    if (ep.method !== req.method) continue;

    // Check exact match
    if (ep.path === req.path) {
      matchedEndpoint = ep;
      matchedProjectId = ep.projectId;
      break;
    }

    // Check dynamic parameters match
    const params = matchDynamicPath(ep.path, req.path);
    if (params) {
      matchedEndpoint = ep;
      matchedProjectId = ep.projectId;
      pathParams = params;
      break;
    }
  }

  if (!matchedEndpoint) {
    return next();
  }

  const startTime = Date.now();

  // AUTHENTICATION CHECK
  if (matchedEndpoint.isAuthRequired) {
    const authHeader = req.headers["authorization"];
    const customHeader = req.headers["x-api-key"];
    let token = "";

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    } else if (customHeader) {
      token = customHeader as string;
    }

    const projectKeys = db.apiKeys.filter((ak) => ak.projectId === matchedProjectId && ak.isEnabled);
    const keyMatched = projectKeys.find((ak) => ak.key === token);

    if (!keyMatched) {
      const responseTime = Date.now() - startTime;
      const failedLog = {
        id: "log_" + Math.random().toString(36).substring(2, 11),
        projectId: matchedProjectId,
        endpointId: matchedEndpoint.id,
        path: req.originalUrl,
        method: req.method,
        requestHeaders: Object.entries(req.headers).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        requestBody: typeof req.body === "string" ? req.body : JSON.stringify(req.body),
        queryParams: Object.entries(req.query).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        responseStatus: 401,
        responseTimeMs: responseTime,
        isErrorSimulated: false,
        timestamp: new Date().toISOString()
      };
      
      db.logs.unshift(failedLog);
      writeDB(db);

      res.status(401).json({
        error: "401 Unauthorized",
        message: "Endpoint requires authentication. Please provide a valid 'Authorization: Bearer sk_mock_...' or 'X-API-Key' matching this project's enabled API keys."
      });
      return;
    }
  }

  // ERROR RATE SIMULATION
  const errorTriggered = matchedEndpoint.errorRate > 0 && (Math.random() * 100) < matchedEndpoint.errorRate;
  const delay = matchedEndpoint.responseDelay || 0;

  setTimeout(() => {
    const responseTime = Date.now() - startTime;

    if (errorTriggered) {
      const errorStatus = matchedEndpoint.customErrorStatus || 500;
      const responseBody = JSON.stringify({
        error: `Simulated Error (${errorStatus})`,
        message: `This failure was generated due to a custom defined ${matchedEndpoint.errorRate}% error rate probability.`,
        timestamp: new Date().toISOString()
      });

      const errorLog = {
        id: "log_" + Math.random().toString(36).substring(2, 11),
        projectId: matchedProjectId,
        endpointId: matchedEndpoint.id,
        path: req.originalUrl,
        method: req.method,
        requestHeaders: Object.entries(req.headers).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        requestBody: typeof req.body === "string" ? req.body : JSON.stringify(req.body),
        queryParams: Object.entries(req.query).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
        responseStatus: errorStatus,
        responseTimeMs: responseTime,
        isErrorSimulated: true,
        timestamp: new Date().toISOString()
      };

      db.logs.unshift(errorLog);
      writeDB(db);

      res.status(errorStatus);
      res.setHeader("Content-Type", "application/json");
      res.send(responseBody);
      return;
    }

    let responseBody = matchedEndpoint.responseBody;

    if (pathParams.id) {
      try {
        const listEp = db.endpoints.find((e: any) => e.path === "/students" && e.method === "GET");
        if (listEp) {
          const studentsArray = JSON.parse(listEp.responseBody);
          if (Array.isArray(studentsArray)) {
            const matchedStudent = studentsArray.find((s: any) => s.enrollNo === pathParams.id || String(s.srNo) === pathParams.id);
            if (matchedStudent) {
              responseBody = JSON.stringify(matchedStudent, null, 2);
            }
          }
        }
      } catch (err) {
        console.error("Dynamic student detection error:", err);
      }
    }

    if (responseBody === matchedEndpoint.responseBody) {
      // Process interpolation
      try {
        responseBody = interpolateMockResponse(
          responseBody,
          pathParams,
          req.query,
          req.headers,
          req.body
        );
      } catch (e) {
        console.error("Interpolation error:", e);
      }
    }

    // Set Custom Headers
    if (matchedEndpoint.responseHeaders && Array.isArray(matchedEndpoint.responseHeaders)) {
      matchedEndpoint.responseHeaders.forEach((hdr: any) => {
        if (hdr.key && hdr.value) res.setHeader(hdr.key, hdr.value);
      });
    }

    // Fallback Content-Type if omitted
    if (!res.getHeader("Content-Type")) {
      res.setHeader("Content-Type", "application/json");
    }

    // Save request log
    const successLog = {
      id: "log_" + Math.random().toString(36).substring(2, 11),
      projectId: matchedProjectId,
      endpointId: matchedEndpoint.id,
      path: req.originalUrl,
      method: req.method,
      requestHeaders: Object.entries(req.headers).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
      requestBody: typeof req.body === "string" ? req.body : JSON.stringify(req.body),
      queryParams: Object.entries(req.query).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {}),
      responseStatus: matchedEndpoint.responseStatus,
      responseTimeMs: responseTime,
      isErrorSimulated: false,
      timestamp: new Date().toISOString()
    };

    db.logs.unshift(successLog);
    if (db.logs.length > 250) {
      db.logs = db.logs.slice(0, 250);
    }
    writeDB(db);

    res.status(matchedEndpoint.responseStatus || 200);
    res.send(responseBody);
  }, delay);
});


// ----------------------------------------------------
// VITE DEV SERVER OR STATIC INGRESS INTEGRATION
// Handling dev vs production routes accordingly
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Vite dev server middleware loading...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled production assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CO-6k server is running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
