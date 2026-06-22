import React, { useState, useEffect } from "react";
import { Project, AiGenerationResult, AiGeneratedEndpoint } from "../types";
import { Brain, Sparkles, Send, Loader2, Check, RefreshCw, Cpu, Layers, Copy, Zap, ArrowRight, ArrowLeft, Layout, Terminal, Code, AlertTriangle } from "lucide-react";

interface AiGeneratorViewProps {
  projects: Project[];
  onGenerate: (prompt: string) => Promise<AiGenerationResult>;
  onDeployEndpoints: (projectId: string, endpoints: AiGeneratedEndpoint[]) => Promise<any>;
  onClose: () => void;
  onNavigateToProject: (projectId: string) => void;
  onCreateProject: (name: string, description: string) => Promise<Project>;
}

export default function AiGeneratorView({
  projects,
  onGenerate,
  onDeployEndpoints,
  onClose,
  onNavigateToProject,
  onCreateProject
}: AiGeneratorViewProps) {
  const [prompt, setPrompt] = useState("Create a comprehensive blogging and cataloging system with posts, users, comments and categories");
  const [isLoading, setIsLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiGenerationResult | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  
  // Deployment States
  const [selectedProjectId, setSelectedProjectId] = useState("co-6k");
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploySuccess, setDeploySuccess] = useState(false);
  const [selectedDeployMethod, setSelectedDeployMethod] = useState<"existing" | "new">("existing");
  const [newProjectName, setNewProjectName] = useState("");

  const [activeTab, setActiveTab] = useState<"summary" | "endpoints" | "openapi">("summary");
  const [selectedEpIndex, setSelectedEpIndex] = useState(0);
  const [copiedDoc, setCopiedDoc] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // Funny reassurance notes to keep loading engaging
  const [loadingNote, setLoadingNote] = useState("Initializing backend blueprint architects...");
  const reassureNotes = [
    "Synthesizing microservices configuration nodes...",
    "Modeling custom database schema collections...",
    "Populating realistic JSON mock data items...",
    "Formulating OpenAPI standard response layouts...",
    "Structuring Swagger YAML documentation..."
  ];

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      let idx = 0;
      interval = setInterval(() => {
        idx = (idx + 1) % reassureNotes.length;
        setLoadingNote(reassureNotes[idx]);
      }, 2500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading]);

  // Sync default target project dropdown
  useEffect(() => {
    setSelectedProjectId("co-6k");
  }, [projects]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setAiResult(null);
    setErrorText(null);
    setDeploySuccess(false);
    try {
      const res = await onGenerate(prompt.trim());
      setAiResult(res);
      setActiveTab("summary");
      setSelectedEpIndex(0);
      
      // Auto prefill project names based on prompt
      const firstWord = prompt.trim().split(" ")[0] || "AI_Generated";
      setNewProjectName(`${firstWord} Platform`);
    } catch (err: any) {
      console.error("AI Generation error:", err);
      let niceMsg = err.message || "";
      if (niceMsg.includes("PERMISSION_DENIED") || niceMsg.includes("leaked") || niceMsg.includes("API key")) {
        niceMsg = "Your Gemini API Key has been reported as leaked or is invalid. To resolve this instantly, please navigate to the 'Settings' icon in the top right, update your API key credentials under Secrets (GEMINI_API_KEY) and refresh your workspace tab.";
      }
      setErrorText(niceMsg || "An atypical response error occurred during AI modeling. Ensure your Gemini API Key is configured.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeploy = async () => {
    if (!aiResult) return;
    setIsDeploying(true);
    setErrorText(null);
    
    try {
      let targetProjectId = "co-6k";
      
      // Create new workspace if selected (legacy fallback, but locked to existing)
      if (selectedDeployMethod === "new") {
        if (!newProjectName.trim()) {
          setErrorText("Please specify a project name.");
          setIsDeploying(false);
          return;
        }
        const createdProj = await onCreateProject(
          newProjectName.trim(), 
          `AI Generated REST API suite. Summary: ${aiResult.summary.substring(0, 150)}...`
        );
        targetProjectId = createdProj.id;
      }

      await onDeployEndpoints(targetProjectId, aiResult.endpoints);
      setDeploySuccess(true);
      
      // Wait slightly, then direct user to builder
      setTimeout(() => {
        onNavigateToProject(targetProjectId);
      }, 1500);

    } catch (err: any) {
      console.error("Deployment failed:", err);
      setErrorText(err.message || "Failed to deploy endpoints.");
    } finally {
      setIsDeploying(false);
    }
  };

  const handleCopyDoc = (doc: string) => {
    navigator.clipboard.writeText(doc);
    setCopiedDoc(true);
    setTimeout(() => setCopiedDoc(false), 2000);
  };

  const handleCopyPayload = (payload: string) => {
    navigator.clipboard.writeText(payload);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  const getMethodBadgeClass = (m: string) => {
    switch (m) {
      case "GET": return "bg-emerald-500/10 text-emerald-400 border border-emerald-505/20";
      case "POST": return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      case "PUT": return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "DELETE": return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
      default: return "bg-purple-500/10 text-purple-400 border border-purple-500/20";
    }
  };

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto font-sans text-xs">
      
      {/* Upper header */}
      <div className="flex items-center gap-3 border-b border-slate-805 pb-5">
        <button
          onClick={onClose}
          className="p-1 px-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-3 h-3 inline mr-1" />
          <span>Exit Generator</span>
        </button>
        <div className="h-5 w-[1px] bg-slate-800" />
        <div>
          <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-400" />
            Gateway Blueprint Engine
          </h1>
          <p className="text-slate-400 text-xs mt-1">Design rich custom application structures, OpenAPI specifications and dummy mock data schemas instantly with natural text prompts.</p>
        </div>
      </div>

      {/* Main Form trigger prompt */}
      <form onSubmit={handleGenerate} className="p-5 rounded-[20px] bg-slate-900/40 backdrop-blur-md border border-slate-800/80 space-y-4">
        <div>
          <label className="block text-slate-400 text-[10px] uppercase tracking-wider mb-2 font-bold flex items-center gap-1 leading-relaxed">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            Describe the system backend API you want to model:
          </label>
          <textarea
            required
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 px-4 py-3 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-505 resize-none leading-relaxed"
            placeholder="e.g. Design a complete task management CRM platform with users, deals and activity logs."
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <p className="text-[10px] text-slate-500 font-sans max-w-sm">The automation engine will automatically build active paths, mock responses database, variables schemas and generate interactive documents.</p>
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-all shadow-md shadow-indigo-950/20 font-sans text-xs"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-white" /> : <Send className="w-3 h-3 text-white fill-white" />}
            <span>Modeling Blueprint</span>
          </button>
        </div>
      </form>

      {/* ERROR MESSAGE CARD */}
      {errorText && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-[14px] flex items-start gap-3 mt-4 text-rose-300">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-white">An error occurred during call</h4>
            <p className="leading-relaxed text-slate-300">{errorText}</p>
          </div>
        </div>
      )}

      {/* LOADING SCREEN STAGE OVERLAYS */}
      {isLoading && (
        <div className="py-24 bg-slate-900/10 border border-slate-800 rounded-[20px] flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <h4 className="text-white font-semibold font-sans text-xs">Structuring API layouts...</h4>
          <p className="text-[10.5px] text-slate-400 font-mono italic max-w-xs transition-opacity">{loadingNote}</p>
        </div>
      )}

      {/* RENDER DYNAMIC MODELED API RESULTS */}
      {aiResult && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in pb-12 text-left font-sans">
          
          {/* Left Column: Result Details Display area */}
          <div className="md:col-span-2 space-y-5 bg-slate-900/40 backdrop-blur-md rounded-[20px] border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              {/* Document Tabs */}
              <div className="flex gap-2 border-b border-slate-800 pb-3 mb-4">
                <button
                  onClick={() => setActiveTab("summary")}
                  className={`px-3 py-1 bg-transparent text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                    activeTab === "summary"
                      ? "text-indigo-400 border-indigo-500/35 bg-slate-950 shadow"
                      : "text-slate-400 border-transparent hover:text-white"
                  }`}
                >
                  Model Summary
                </button>
                <button
                  onClick={() => setActiveTab("endpoints")}
                  className={`px-3 py-1 bg-transparent text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                    activeTab === "endpoints"
                      ? "text-indigo-400 border-indigo-500/35 bg-slate-950 shadow"
                      : "text-slate-400 border-transparent hover:text-white"
                  }`}
                >
                  Generated Slates ({aiResult.endpoints.length})
                </button>
                <button
                  onClick={() => setActiveTab("openapi")}
                  className={`px-3 py-1 bg-transparent text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                    activeTab === "openapi"
                      ? "text-indigo-400 border-indigo-500/35 bg-slate-950 shadow"
                      : "text-slate-400 border-transparent hover:text-white"
                  }`}
                >
                  OpenAPI 3.0 Doc
                </button>
              </div>

              {/* CONTENTS */}
              {activeTab === "summary" && (
                <div className="space-y-4 text-left leading-relaxed text-slate-300">
                  <span className="text-[9px] text-indigo-400 font-mono font-bold block select-none uppercase">Architect executive summary</span>
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 whitespace-pre-wrap leading-relaxed text-slate-300 font-sans text-xs">
                    {aiResult.summary}
                  </div>
                </div>
              )}

              {activeTab === "endpoints" && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {/* Endpoints sidebar lists selector */}
                  <div className="md:col-span-2 space-y-1 max-h-72 overflow-y-auto pr-1">
                    {aiResult.endpoints.map((ep, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded-lg border cursor-pointer font-mono text-[10px] text-left transition-all truncate ${
                          selectedEpIndex === idx
                            ? "bg-slate-950 border-indigo-500 text-indigo-400"
                            : "bg-slate-900/30 border-transparent text-slate-300 hover:bg-slate-950"
                        }`}
                        onClick={() => setSelectedEpIndex(idx)}
                      >
                        <span className="text-[9px] font-extrabold mr-2 uppercase block sm:inline">{ep.method}</span>
                        <span className="font-sans font-bold">{ep.path}</span>
                      </div>
                    ))}
                  </div>

                  {/* Endpoint Preview Card details panel */}
                  <div className="md:col-span-3 p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl space-y-3 flex flex-col justify-between h-72 overflow-y-auto">
                    {aiResult.endpoints[selectedEpIndex] && (
                      <div className="space-y-2.5 text-left flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase ${getMethodBadgeClass(aiResult.endpoints[selectedEpIndex].method)}`}>
                              {aiResult.endpoints[selectedEpIndex].method}
                            </span>
                            <span className="text-[9px] text-indigo-400 font-mono">Matched path: {aiResult.endpoints[selectedEpIndex].path}</span>
                          </div>

                          <h5 className="text-white font-bold font-sans mt-2 text-xs">{aiResult.endpoints[selectedEpIndex].name}</h5>
                          <p className="text-slate-500 text-[10px] leading-normal">{aiResult.endpoints[selectedEpIndex].description}</p>
                        </div>

                        <div className="mt-2">
                          <div className="flex items-center justify-between mb-1 text-[8.5px] font-mono text-slate-500">
                            <span>MOCK PAYLOAD JSON</span>
                            <button
                              onClick={() => handleCopyPayload(aiResult.endpoints[selectedEpIndex].responseBody)}
                              className="text-slate-500 hover:text-white transition-colors cursor-pointer"
                            >
                              {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <pre className="p-2.5 bg-slate-950 rounded text-[9.5px] font-mono text-slate-300 border border-slate-900 overflow-x-auto h-28 text-left select-all">
                            {aiResult.endpoints[selectedEpIndex].responseBody}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "openapi" && (
                <div className="space-y-2 text-left relative">
                  <div className="flex items-center justify-between text-[9px] text-indigo-450 font-mono font-bold uppercase select-none">
                    <span>yaml specification schema documentation</span>
                    <button
                      onClick={() => handleCopyDoc(aiResult.openApiDoc)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedDoc ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 animate-pulse" />}
                      <span className="text-[10px] font-sans">Copy YAML Doc</span>
                    </button>
                  </div>
                  <pre className="p-3 bg-slate-950 font-mono text-[9px] leading-relaxed text-emerald-300 overflow-x-auto rounded-xl border border-slate-850 h-[300px] text-left select-all">
                    {aiResult.openApiDoc}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-850/80 text-[11px] text-slate-500 flex items-center justify-between mt-6">
              <span>Blueprint fully validated and structured for immediate deployment.</span>
              <span>Deploy on the right layout.</span>
            </div>
          </div>

          {/* Right Column: Deployment settings container */}
          <div className="p-5 bg-gradient-to-br from-indigo-950/20 via-slate-900 to-slate-950/40 backdrop-blur-md rounded-[20px] border border-indigo-500/20 space-y-4 self-start">
            <span className="text-[10px] text-indigo-400 font-mono tracking-wider block font-bold select-none uppercase">Deploy to Workspace</span>
            
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-1 text-left font-sans">
                <p className="text-[10px] font-bold uppercase text-slate-500">Selected Target Project</p>
                <p className="text-white font-extrabold text-xs">co-6k</p>
                <p className="text-[10.5px] text-slate-400 leading-relaxed mt-1">Generated REST slates will be published directly inside your <span className="text-cyan-400">co-6k</span> API gateway sandbox.</p>
              </div>

              {deploySuccess ? (
                <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl space-y-1 mt-6 text-center">
                  <p className="font-bold">✓ Workspace Deployed!</p>
                  <p className="text-[10px]">Redirecting to mock route cataloging engine...</p>
                </div>
              ) : (
                <button
                  onClick={handleDeploy}
                  disabled={isDeploying}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-bold text-white rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.98] shadow-lg shadow-indigo-950/20 font-sans"
                >
                  {isDeploying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Writing Mock Paths...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 text-cyan-300 fill-cyan-300" />
                      <span>Publish AI Sandbox APIs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
