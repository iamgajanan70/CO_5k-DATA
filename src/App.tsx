import React, { useState, useEffect } from "react";
import { Project, Endpoint, ApiKey, WebhookSession, WebhookRequest, RequestLog, UserProfile, AiGeneratedEndpoint, AiGenerationResult } from "./types";
import LandingView from "./components/LandingView";
import DashboardView from "./components/DashboardView";
import EndpointBuilderView from "./components/EndpointBuilderView";
import PlaygroundView from "./components/PlaygroundView";
import LogsView from "./components/LogsView";
import WebhooksView from "./components/WebhooksView";
import AnalyticsView from "./components/AnalyticsView";
import SettingsView from "./components/SettingsView";
import DocsView from "./components/DocsView";
import AiGeneratorView from "./components/AiGeneratorView";
import { Sparkles, Layers, Terminal, Settings, Activity, Heart, Key, Folder, BookOpen, Plus, Check, Loader2, PlayCircle, ArrowRight, LayoutGrid, Cpu, LogOut, Github, Code, Info } from "lucide-react";

type ActiveTab = "landing" | "dashboard" | "builder" | "playground" | "logs" | "webhooks" | "analytics" | "settings" | "docs" | "ai_generator";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>("landing");
  
  // App Core States
  const [profile, setProfile] = useState<UserProfile>({
    id: "dev-default",
    email: "someonespecial522@gmail.com",
    username: "CO_Architect",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    createdAt: new Date().toISOString()
  });

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookSession[]>([]);

  // Loading States
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [isProjectsLoading, setIsProjectsLoading] = useState(false);
  const [isEndpointsLoading, setIsEndpointsLoading] = useState(false);

  // Load User Profile & Initial Projects
  useEffect(() => {
    fetchProfile();
    fetchProjects();
    fetchWebhooks();
  }, []);

  // Whenever selected project changes, sync endpoints, API keys, and logs
  useEffect(() => {
    if (selectedProjectId) {
      fetchEndpoints(selectedProjectId);
      fetchApiKeys(selectedProjectId);
      fetchLogs(selectedProjectId);
    } else {
      setEndpoints([]);
      setApiKeys([]);
      setLogs([]);
    }
  }, [selectedProjectId]);

  // API Call: Fetch User Profile
  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/auth/profile");
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (err) {
      console.error("Failed to sync profile handle:", err);
    }
  };

  // API Call: Update User Profile
  const handleUpdateProfile = async (email: string, username: string) => {
    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username })
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        return data;
      }
    } catch (err) {
      console.error("Failed to update profile", err);
      throw err;
    }
  };

  // API Call: Fetch All Projects
  const fetchProjects = async () => {
    setIsProjectsLoading(true);
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
        if (data.length > 0 && !selectedProjectId) {
          setSelectedProjectId(data[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to sync projects catalog", err);
    } finally {
      setIsProjectsLoading(false);
    }
  };

  // API Call: Create Project
  const handleCreateProject = async (name: string, description: string): Promise<any> => {
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description })
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to catalog project.");
      }
      const newProj = await res.json();
      setProjects((prev) => [...prev, newProj]);
      setSelectedProjectId(newProj.id);
      return newProj;
    } catch (err) {
      console.error("Failed to initialize project directory", err);
      throw err;
    }
  };

  // API Call: Edit Project
  const handleEditProject = async (id: string, name: string, description: string) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description })
      });
      if (res.ok) {
        const updated = await res.json();
        setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      }
    } catch (err) {
      console.error("Failed to rename project", err);
      throw err;
    }
  };

  // API Call: Delete Project
  const handleDeleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== id));
        if (selectedProjectId === id) {
          setSelectedProjectId("");
        }
      }
    } catch (err) {
      console.error("Failed to purge workspace", err);
      throw err;
    }
  };

  // API Call: Fetch Endpoints for Project
  const fetchEndpoints = async (projectId: string) => {
    setIsEndpointsLoading(true);
    try {
      const res = await fetch(`/api/endpoints/${projectId}`);
      if (res.ok) {
        setEndpoints(await res.json());
      }
    } catch (err) {
      console.error("Failed to sync endpoints catalog:", err);
    } finally {
      setIsEndpointsLoading(false);
    }
  };

  // API Call: Create Mock Endpoint
  const handleCreateEndpoint = async (data: Partial<Endpoint>) => {
    try {
      const res = await fetch("/api/endpoints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, projectId: selectedProjectId })
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to deploy mock path.");
      }
      const added = await res.json();
      setEndpoints((prev) => [...prev, added]);
      return added;
    } catch (err) {
      console.error("Failed to serialize dynamic route definition", err);
      throw err;
    }
  };

  // API Call: Edit Mock Endpoint
  const handleEditEndpoint = async (id: string, data: Partial<Endpoint>) => {
    try {
      const res = await fetch(`/api/endpoints/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update configuration.");
      }
      const updated = await res.json();
      setEndpoints((prev) => prev.map((ep) => (ep.id === id ? updated : ep)));
      return updated;
    } catch (err) {
      console.error("Failed to modify model path settings", err);
      throw err;
    }
  };

  // API Call: Delete Mock Endpoint
  const handleDeleteEndpoint = async (id: string) => {
    try {
      const res = await fetch(`/api/endpoints/${id}`, { method: "DELETE" });
      if (res.ok) {
        setEndpoints((prev) => prev.filter((ep) => ep.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete endpoint", err);
      throw err;
    }
  };

  // API Call: Fetch Api Keys
  const fetchApiKeys = async (projectId: string) => {
    try {
      const res = await fetch(`/api/keys/${projectId}`);
      if (res.ok) {
        setApiKeys(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch keys", err);
    }
  };

  // API Call: Generate API Key
  const handleAddApiKey = async (projectId: string, name: string) => {
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, name })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create security key.");
      }
      const added = await res.json();
      setApiKeys((prev) => [...prev, added]);
      return added;
    } catch (err) {
      console.error("Failed to generate key", err);
      throw err;
    }
  };

  // API Call: Toggle API Key State
  const handleToggleApiKey = async (id: string) => {
    try {
      const res = await fetch(`/api/keys/${id}/toggle`, { method: "PUT" });
      if (res.ok) {
        const updated = await res.json();
        setApiKeys((prev) => prev.map((k) => (k.id === id ? updated : k)));
      }
    } catch (err) {
      console.error("Failed to toggle state:", err);
    }
  };

  // API Call: Delete API Key
  const handleDeleteApiKey = async (id: string) => {
    try {
      const res = await fetch(`/api/keys/${id}`, { method: "DELETE" });
      if (res.ok) {
        setApiKeys((prev) => prev.filter((k) => k.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete key", err);
    }
  };

  // API Call: Fetch Logs
  const fetchLogs = async (projectId: string) => {
    try {
      const res = await fetch(`/api/logs/${projectId}`);
      if (res.ok) {
        setLogs(await res.json());
      }
    } catch (err) {
      console.error("Failed to retrieve logs", err);
    }
  };

  // API Call: Clear Request Logs
  const handleClearLogs = async () => {
    if (!selectedProjectId) return;
    try {
      const res = await fetch(`/api/logs/${selectedProjectId}`, { method: "DELETE" });
      if (res.ok) {
        setLogs([]);
      }
    } catch (err) {
      console.error("Failed to purge logs history", err);
    }
  };

  // API Call: Fetch Webhook Sessions
  const fetchWebhooks = async () => {
    try {
      const res = await fetch("/api/webhooks");
      if (res.ok) {
        setWebhooks(await res.json());
      }
    } catch (err) {
      console.error("Failed to retrieve webhooks list", err);
    }
  };

  // API Call: Create Webhook Bucket
  const handleAddWebhook = async (name: string) => {
    try {
      const res = await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        const added = await res.json();
        setWebhooks((prev) => [...prev, added]);
        return added;
      }
    } catch (err) {
      console.error("Failed to write webhook inspect session:", err);
      throw err;
    }
  };

  // API Call: Delete Webhook inspector instance
  const handleDeleteWebhook = async (id: string) => {
    try {
      const res = await fetch(`/api/webhooks/${id}`, { method: "DELETE" });
      if (res.ok) {
        setWebhooks((prev) => prev.filter((w) => w.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete webhook bucket", err);
    }
  };

  // API Call: Clear Webhook received logs
  const handleClearWebhookRequests = async (id: string) => {
    try {
      const res = await fetch(`/api/webhooks/${id}/clear`, { method: "DELETE" });
      return res.ok;
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch requests for specific webhook bucket
  const handleFetchWebhookRequests = async (id: string): Promise<WebhookRequest[]> => {
    try {
      const res = await fetch(`/api/webhooks/${id}/requests`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error("Failed to fetch requests", err);
    }
    return [];
  };

  // API Call: AI generate REST endpoints using Gemini models
  const handleGenerateAiBlueprint = async (prompt: string): Promise<AiGenerationResult> => {
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "AI Model generation failed.");
      }
      return await res.json();
    } catch (err) {
      console.error("AI Generation error", err);
      throw err;
    }
  };

  // Deploy AI Endpoints Batch against Project
  const handleDeployEndpoints = async (projectId: string, endpointsList: AiGeneratedEndpoint[]) => {
    try {
      // Create endpoints sequentially to avoid write race locks
      for (const ep of endpointsList) {
        await fetch("/api/endpoints", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId,
            name: ep.name,
            description: ep.description,
            path: ep.path,
            method: ep.method,
            responseStatus: ep.responseStatus,
            responseDelay: 0,
            responseBody: ep.responseBody,
            responseHeaders: [{ key: "Content-Type", value: "application/json" }],
            isAuthRequired: false,
            errorRate: 0
          })
        });
      }
      // Re-trigger projects & endpoints catalog mapping reload
      await fetchProjects();
      if (selectedProjectId === projectId) {
        await fetchEndpoints(projectId);
      }
    } catch (err) {
      console.error("Deployment failed", err);
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 flex flex-col font-sans relative antialiased selection:bg-indigo-600/30 selection:text-white">
      {/* Visual Accent Top Bar */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-505 to-cyan-505 opacity-50 z-50 pointer-events-none" />

      {/* Global Navigation Header Header */}
      <header className="sticky top-0 z-40 bg-[#070b13]/85 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex items-center justify-between gap-4">
        {/* Logo and home link */}
        <div
          onClick={() => setActiveTab("landing")}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-900/20 group-hover:scale-105 transition-all">
            <Sparkles className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight text-white font-sans flex items-center gap-1.5">
              VDF Computer
              <span className="text-[9px] font-mono font-medium px-1.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                REGISTRY & SANDBOX
              </span>
            </h1>
            <p className="text-[10px] text-slate-500 font-sans tracking-wide leading-none mt-0.5">Computer Engineering (CO) Department</p>
          </div>
        </div>

        {/* Global tab routing inside client dashboard */}
        {activeTab !== "landing" && (
          <nav className="hidden lg:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-900 max-w-full font-sans">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "dashboard" || activeTab === "builder" ? "bg-slate-900 text-white font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              <span>Mock Workspaces</span>
            </button>

            <button
              onClick={() => setActiveTab("playground")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "playground" ? "bg-slate-900 text-indigo-400 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span>Sandbox Console</span>
            </button>

            <button
              onClick={() => setActiveTab("logs")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "logs" ? "bg-slate-900 text-indigo-400 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Code Logs</span>
            </button>

            <button
              onClick={() => setActiveTab("webhooks")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "webhooks" ? "bg-slate-900 text-indigo-400 font-bold" : "text-[#10B981] hover:text-white"
              }`}
            >
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              <span>Webhook Inspector</span>
            </button>

            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "analytics" ? "bg-slate-900 text-indigo-400 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              <span>Stats Stats</span>
            </button>

            <button
              onClick={() => setActiveTab("docs")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "docs" ? "bg-slate-900 text-indigo-400 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Developer Guides</span>
            </button>
          </nav>
        )}

        {/* Global Auth profile / settings click & trigger */}
        <div className="flex items-center gap-3">
          {activeTab !== "landing" && (
            <>
              {/* Gemini Trigger button */}
              <button
                onClick={() => setActiveTab("ai_generator")}
                className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-550/20 border border-indigo-500/30 rounded-xl text-indigo-300 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer relative shadow overflow-hidden group"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>REST Gateway Lab</span>
              </button>

              <button
                onClick={() => setActiveTab("settings")}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  activeTab === "settings"
                    ? "bg-slate-900 border-indigo-500 text-indigo-400"
                    : "bg-slate-950/60 border-slate-900 text-slate-400 hover:text-white"
                }`}
                title="Workspace Credentials settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </>
          )}

          {activeTab === "landing" ? (
            <button
              onClick={() => setActiveTab("dashboard")}
              className="px-4.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl cursor-pointer hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center gap-2 shadow shadow-indigo-900/15"
            >
              <span>Launch Sandbox Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => setActiveTab("landing")}
              className="p-2 bg-slate-950/40 hover:bg-slate-900 border border-slate-900 text-slate-500 hover:text-white rounded-xl transition-all cursor-pointer"
              title="Return to Splash"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Dynamic View Content Dispatcher */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        {activeTab === "landing" && (
          <LandingView
            onGetStarted={() => setActiveTab("dashboard")}
            onNavigateToDocs={() => setActiveTab("docs")}
          />
        )}

        {activeTab === "dashboard" && (
          <DashboardView
            projects={projects}
            onCreateProject={handleCreateProject}
            onEditProject={handleEditProject}
            onDeleteProject={handleDeleteProject}
            onSelectProject={(id) => {
              setSelectedProjectId(id);
              setActiveTab("builder");
            }}
            onOpenAiGenerator={() => setActiveTab("ai_generator")}
            isLoading={isProjectsLoading}
          />
        )}

        {activeTab === "builder" && (
          <div className="space-y-4">
            {/* Quick folder location feedback header */}
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono select-none">
              <Folder className="w-3.5 h-3.5" />
              <span>MOCKED PROJECTS</span>
              <span>/</span>
              <span className="text-cyan-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-900 uppercase">
                {projects.find((p) => p.id === selectedProjectId)?.name || selectedProjectId}
              </span>
            </div>

            <EndpointBuilderView
              projectId={selectedProjectId}
              projectName={projects.find((p) => p.id === selectedProjectId)?.name || "Workspace Catalog"}
              endpoints={endpoints}
              onCreateEndpoint={handleCreateEndpoint}
              onEditEndpoint={handleEditEndpoint}
              onDeleteEndpoint={handleDeleteEndpoint}
              onBackToDashboard={() => setActiveTab("dashboard")}
              onNavigateToPlayground={() => setActiveTab("playground")}
            />
          </div>
        )}

        {activeTab === "playground" && (
          <PlaygroundView
            projects={projects}
            endpoints={endpoints}
            selectedProjectId={selectedProjectId}
            onSelectProject={(id) => setSelectedProjectId(id)}
          />
        )}

        {activeTab === "logs" && (
          <LogsView
            logs={logs}
            onClearLogs={handleClearLogs}
            onRefresh={() => selectedProjectId && fetchLogs(selectedProjectId)}
            isLoading={isEndpointsLoading}
          />
        )}

        {activeTab === "webhooks" && (
          <WebhooksView
            webhooks={webhooks}
            onAddWebhook={handleAddWebhook}
            onDeleteWebhook={handleDeleteWebhook}
            onClearWebhookRequests={handleClearWebhookRequests}
            onFetchRequests={handleFetchWebhookRequests}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsView
            logs={logs}
            endpoints={endpoints}
            onRefresh={() => selectedProjectId && fetchLogs(selectedProjectId)}
            isLoading={isEndpointsLoading}
          />
        )}

        {activeTab === "settings" && (
          <SettingsView
            projects={projects}
            selectedProjectId={selectedProjectId}
            onSelectProject={(id) => setSelectedProjectId(id)}
            apiKeys={apiKeys}
            onAddApiKey={handleAddApiKey}
            onToggleApiKey={handleToggleApiKey}
            onDeleteApiKey={handleDeleteApiKey}
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {activeTab === "docs" && <DocsView />}

        {activeTab === "ai_generator" && (
          <AiGeneratorView
            projects={projects}
            onGenerate={handleGenerateAiBlueprint}
            onDeployEndpoints={handleDeployEndpoints}
            onClose={() => setActiveTab("dashboard")}
            onNavigateToProject={(id) => {
              setSelectedProjectId(id);
              setActiveTab("builder");
            }}
            onCreateProject={handleCreateProject}
          />
        )}
      </main>

      {/* Decorative floating indicators in margin to keep environment elegant and non-tech larping */}
      <footer className="border-t border-slate-900 py-6 text-center text-slate-600 text-[10.5px] font-sans mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500">
          <p>© {new Date().getFullYear()} VDF Computer — Student Enrollment Mock Portal.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" /> for Computer Engineering (CO).
          </p>
        </div>
      </footer>
    </div>
  );
}
