import React, { useState } from "react";
import { Endpoint, HeaderPair } from "../types";
import { Plus, Trash2, Edit2, Copy, Check, ExternalLink, ShieldCheck, Clock, AlertCircle, Layout, Search, ArrowLeft, Terminal, KeyRound } from "lucide-react";

interface EndpointBuilderViewProps {
  projectId: string;
  projectName: string;
  endpoints: Endpoint[];
  onCreateEndpoint: (data: Partial<Endpoint>) => Promise<any>;
  onEditEndpoint: (id: string, data: Partial<Endpoint>) => Promise<any>;
  onDeleteEndpoint: (id: string) => Promise<any>;
  onBackToDashboard: () => void;
  onNavigateToPlayground: () => void;
}

export default function EndpointBuilderView({
  projectId,
  projectName,
  endpoints,
  onCreateEndpoint,
  onEditEndpoint,
  onDeleteEndpoint,
  onBackToDashboard,
  onNavigateToPlayground
}: EndpointBuilderViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMethodFilter, setSelectedMethodFilter] = useState("ALL");

  // Dialog / Panel Control States
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [path, setPath] = useState("");
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'>('GET');
  const [status, setStatus] = useState(200);
  const [delay, setDelay] = useState(0);
  const [isAuthRequired, setIsAuthRequired] = useState(false);
  const [errorRate, setErrorRate] = useState(0);
  const [customErrorStatus, setCustomErrorStatus] = useState(500);
  const [responseHeaders, setResponseHeaders] = useState<HeaderPair[]>([{ key: "Content-Type", value: "application/json" }]);
  const [responseBody, setResponseBody] = useState(`{\n  "status": "success",\n  "message": "Dynamic record fetched."\n}`);

  // Validation
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [isCopiedId, setIsCopiedId] = useState<string | null>(null);

  // Check valid JSON
  const handleBodyChange = (txt: string) => {
    setResponseBody(txt);
    if (!txt.trim()) {
      setJsonError(null);
      return;
    }
    try {
      JSON.parse(txt);
      setJsonError(null);
    } catch (e: any) {
      setJsonError(e.message);
    }
  };

  const handleAddHeader = () => {
    setResponseHeaders([...responseHeaders, { key: "", value: "" }]);
  };

  const handleUpdateHeader = (index: number, key: string, value: string) => {
    const updated = [...responseHeaders];
    updated[index] = { key, value };
    setResponseHeaders(updated);
  };

  const handleRemoveHeader = (index: number) => {
    setResponseHeaders(responseHeaders.filter((_, idx) => idx !== index));
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setPath("/");
    setMethod("GET");
    setStatus(200);
    setDelay(0);
    setIsAuthRequired(false);
    setErrorRate(0);
    setCustomErrorStatus(500);
    setResponseHeaders([{ key: "Content-Type", value: "application/json" }]);
    setResponseBody(`{\n  "status": "success",\n  "message": "Default mock response body."\n}`);
    setJsonError(null);
    setIsOpen(true);
  };

  const handleOpenEdit = (ep: Endpoint) => {
    setEditingId(ep.id);
    setName(ep.name);
    setDescription(ep.description);
    setPath(ep.path);
    setMethod(ep.method);
    setStatus(ep.responseStatus);
    setDelay(ep.responseDelay);
    setIsAuthRequired(ep.isAuthRequired);
    setErrorRate(ep.errorRate);
    setCustomErrorStatus(ep.customErrorStatus);
    setResponseHeaders(ep.responseHeaders || []);
    setResponseBody(ep.responseBody);
    setJsonError(null);
    setIsOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clean headers: omit blank rows
    const cleanHeaders = responseHeaders.filter(h => h.key.trim() !== "");

    // Path formatting rule
    let cleanedPath = path.trim();
    if (!cleanedPath.startsWith("/")) cleanedPath = "/" + cleanedPath;

    const payload: Partial<Endpoint> = {
      projectId,
      name: name.trim() || `${method} ${cleanedPath}`,
      description: description.trim(),
      path: cleanedPath,
      method,
      responseStatus: Number(status),
      responseDelay: Number(delay),
      responseBody,
      responseHeaders: cleanHeaders,
      isAuthRequired,
      errorRate: Number(errorRate),
      customErrorStatus: Number(customErrorStatus)
    };

    try {
      if (editingId) {
        await onEditEndpoint(editingId, payload);
      } else {
        await onCreateEndpoint(payload);
      }
      setIsOpen(false);
    } catch (err: any) {
      alert(err.message || "Failed to catalog endpoint. Path parameters matching constraints.");
    }
  };

  const handleDeleteEp = async (id: string, path: string, verb: string) => {
    if (confirm(`Are you sure you want to delete mock route ${verb} "${path}"?`)) {
      try {
        await onDeleteEndpoint(id);
      } catch (err: any) {
        alert("Failed to delete endpoint.");
      }
    }
  };

  const handleCopyLink = (ep: Endpoint) => {
    const fullMockUrl = `${window.location.protocol}//${window.location.host}/api/mock/${projectId}${ep.path}`;
    navigator.clipboard.writeText(fullMockUrl);
    setIsCopiedId(ep.id);
    setTimeout(() => setIsCopiedId(null), 2000);
  };

  const filteredEndpoints = endpoints.filter((ep) => {
    const matchesSearch = ep.path.toLowerCase().includes(searchQuery.toLowerCase()) || ep.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMethod = selectedMethodFilter === "ALL" || ep.method === selectedMethodFilter;
    return matchesSearch && matchesMethod;
  });

  const getMethodBadgeClass = (m: string) => {
    switch (m) {
      case "GET": return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "POST": return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      case "PUT": return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "DELETE": return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
      default: return "bg-purple-500/10 text-purple-400 border border-purple-500/20";
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-2">
          <button
            onClick={onBackToDashboard}
            className="p-1 px-2 text-xs bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Dashboard</span>
          </button>
          
          <div className="h-5 w-[1px] bg-slate-800" />
          
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white font-sans">{projectName}</h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono text-[9px] border border-slate-705">
                {endpoints.length} Active Route(s)
              </span>
            </div>
            <p className="text-slate-500 font-mono text-[10px]">Mock base reference: /api/mock/{projectId}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={onNavigateToPlayground}
            className="px-3.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Open Sandbox Tester</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-indigo-950/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Mock Route</span>
          </button>
        </div>
      </div>

      {/* Actions and query inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative md:col-span-2">
          <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search custom route paths or endpoints name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900/40 text-slate-100 placeholder-slate-500 text-xs rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-505 transition-all text-left"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 whitespace-nowrap">Verb Filter:</span>
          <select
            value={selectedMethodFilter}
            onChange={(e) => setSelectedMethodFilter(e.target.value)}
            className="w-full py-2 px-3 bg-slate-900/40 text-slate-300 hover:text-white text-xs border border-slate-800 rounded-xl focus:outline-none cursor-pointer"
          >
            <option value="ALL">ALL VERBS</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>
        </div>
      </div>

      {/* GRID LISTING CUSTOM ROUTES */}
      <div className="space-y-4">
        {filteredEndpoints.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/20 rounded-[20px] border border-dashed border-slate-805">
            <Layout className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-white font-semibold text-sm">No Mock Endpoints Configured</h3>
            <p className="text-slate-500 text-xs max-w-sm mx-auto mt-1 mb-5">Start by cataloging your first endpoint details to allow testing or curl simulations.</p>
            <button
              onClick={handleOpenCreate}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg cursor-pointer transition-all"
            >
              Add Your First Endpoint
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredEndpoints.map((ep) => (
              <div
                key={ep.id}
                className="p-5 rounded-[20px] bg-slate-900/40 backdrop-blur-md border border-slate-800/80 hover:border-slate-700/80 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans relative overflow-hidden"
              >
                {/* Visual decorators for auth state */}
                {ep.isAuthRequired && <div className="absolute top-0 bottom-0 left-0 w-[3px] bg-indigo-500" title="API Authentication key required" />}
                
                <div className="space-y-2 max-w-3xl flex-1 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold font-mono tracking-wider ${getMethodBadgeClass(ep.method)}`}>
                      {ep.method}
                    </span>
                    <h4 className="text-sm font-bold text-white font-mono break-all line-clamp-1">
                      {ep.path}
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-semibold">
                      {ep.responseStatus} Status
                    </span>
                    {ep.responseDelay > 0 && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/10 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-500" />
                        {ep.responseDelay}ms Delay
                      </span>
                    )}
                    {ep.isAuthRequired && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-teal-500/10 text-teal-400 border border-teal-500/10 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-teal-400" />
                        Auth Required
                      </span>
                    )}
                    {ep.errorRate > 0 && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/10 flex items-center gap-1 font-mono">
                        <AlertCircle className="w-3 h-3 text-rose-500" />
                        {ep.errorRate}% Fail Rate
                      </span>
                    )}
                  </div>

                  <p className="text-slate-300 text-xs font-semibold">{ep.name}</p>
                  <p className="text-slate-500 text-xs max-w-2xl">{ep.description || "No specific details generated. Standard response format."}</p>

                  {/* Complete copyable path link mock */}
                  <div className="flex items-center gap-2 bg-slate-950/50 p-2 rounded-lg border border-slate-850/80 max-w-lg">
                    <span className="text-[10px] text-slate-500 font-mono select-none">MOCK URL</span>
                    <input
                      type="text"
                      readOnly
                      value={`${window.location.protocol}//${window.location.host}/api/mock/${projectId}${ep.path}`}
                      className="bg-transparent border-none text-cyan-400 font-mono text-[10px] focus:outline-none flex-1 truncate select-all"
                    />
                    <button
                      onClick={() => handleCopyLink(ep)}
                      className="text-slate-500 hover:text-white transition-colors cursor-pointer"
                      title="Copy deployment link"
                    >
                      {isCopiedId === ep.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <a
                      href={`/api/mock/${projectId}${ep.path}`}
                      target="_blank"
                      rel="referrer"
                      className="text-slate-500 hover:text-indigo-400 transition-colors"
                      title="Test live in browser tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Inline project modification controls */}
                <div className="flex items-center gap-2.5 self-end md:self-center">
                  <button
                    onClick={() => handleOpenEdit(ep)}
                    className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg hover:bg-slate-750 transition-colors cursor-pointer text-xs flex items-center gap-1 font-sans"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit Link</span>
                  </button>
                  <button
                    onClick={() => handleDeleteEp(ep.id, ep.path, ep.method)}
                    className="p-2 border border-slate-800 text-slate-400 hover:text-rose-400 bg-slate-950/20 rounded-lg hover:border-slate-700 transition-colors cursor-pointer text-xs flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EXPANDABLE CREATOR DRAWER/OVERLAY */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border-l border-slate-800 max-w-2xl w-full h-full p-6 shadow-2xl overflow-y-auto relative animate-slide-in text-left flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-5">
                <div>
                  <h3 className="text-md font-bold text-white font-sans">
                    {editingId ? "Modify Custom Route" : "Define Custom REST Endpoint"}
                  </h3>
                  <p className="text-slate-400 text-[11px] mt-1">
                    Describe dynamic query parameter parameters, request delays, authentication keys, and simulate response.
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-1 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white rounded text-xs cursor-pointer"
                >
                  X
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 font-sans text-xs">
                {/* Method and Path fields */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1">
                    <label className="block text-slate-400 text-[11px] mb-1 font-semibold">Method verb</label>
                    <select
                      value={method}
                      onChange={(e: any) => setMethod(e.target.value)}
                      className="w-full bg-slate-950 px-3 py-2 border border-slate-800 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="PATCH">PATCH</option>
                      <option value="DELETE">DELETE</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-slate-400 text-[11px] ::placeholder-slate-500 mb-1 font-semibold">Relative Path *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. /v1/products/:id"
                      value={path}
                      onChange={(e) => setPath(e.target.value)}
                      className="w-full bg-slate-950 px-3 py-2 border border-slate-800 text-white rounded-lg focus:outline-none focus:border-indigo-505 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1 font-semibold">Route Admin Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Fetch Products List"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 px-3 py-2 border border-slate-800 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1 font-semibold">Description</label>
                    <input
                      type="text"
                      placeholder="Provide developer explanation"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-slate-950 px-3 py-2 border border-slate-800 text-white rounded-lg focus:outline-none"
                    />
                  </div>
                </div>

                {/* Advanced simulation metrics: status / delay / auth */}
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 space-y-4">
                  <span className="text-[10px] text-indigo-400 font-mono tracking-widest block mb-2 font-bold select-none">ADVANCED SIMULATION PARAMETERS</span>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-400 text-[10px] mb-1 font-semibold">HTTP Success Code</label>
                      <input
                        type="number"
                        min={100}
                        max={599}
                        value={status}
                        onChange={(e) => setStatus(Number(e.target.value))}
                        className="w-full bg-slate-950 px-3 py-1.5 border border-slate-800 text-white rounded focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] mb-1 font-semibold">Simulated delay (ms)</label>
                      <select
                        value={delay}
                        onChange={(e) => setDelay(Number(e.target.value))}
                        className="w-full bg-slate-950 px-3 py-1.5 border border-slate-800 text-white rounded focus:outline-none cursor-pointer"
                      >
                        <option value={0}>0 ms (Instant)</option>
                        <option value={200}>200 ms</option>
                        <option value={500}>500 ms</option>
                        <option value={1000}>1000 ms (Slow 3G)</option>
                        <option value={2000}>2000 ms (High latency)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] mb-1 font-semibold">Key Auth Required</label>
                      <div className="pt-2 flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="isAuthRequired"
                          checked={isAuthRequired}
                          onChange={(e) => setIsAuthRequired(e.target.checked)}
                          className="accent-indigo-505 w-4 h-4 cursor-pointer"
                        />
                        <label htmlFor="isAuthRequired" className="text-slate-300 text-[10px] font-semibold cursor-pointer select-none">Yes, check bearer key</label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-900 pt-3">
                    <div>
                      <div className="flex justify-between text-[10px] mb-1">
                        <label className="text-slate-400 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 text-rose-500" />
                          <span>Simulated Chaos (Fail Rate):</span>
                        </label>
                        <span className="font-bold text-rose-400 font-mono">{errorRate}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={90}
                        step={5}
                        value={errorRate}
                        onChange={(e) => setErrorRate(Number(e.target.value))}
                        className="w-full accent-rose-500 cursor-ew-resize mt-2"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] mb-1 font-semibold">Simulated Failure Code</label>
                      <select
                        disabled={errorRate === 0}
                        value={customErrorStatus}
                        onChange={(e) => setCustomErrorStatus(Number(e.target.value))}
                        className="w-full bg-slate-950 px-3 py-1 border border-slate-800 disabled:opacity-30 text-white rounded focus:outline-none cursor-pointer"
                      >
                        <option value={400}>400 Bad Request</option>
                        <option value={401}>401 Unauthorized</option>
                        <option value={403}>403 Forbidden</option>
                        <option value={404}>404 Not Found</option>
                        <option value={500}>500 Internal Server Error</option>
                        <option value={503}>503 Service Unavailable</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Response headers constructor */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-slate-400 text-[10px] font-semibold">CUSTOM RESPONSE HEADERS</label>
                    <button
                      type="button"
                      onClick={handleAddHeader}
                      className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                    >
                      + Add Header
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {responseHeaders.map((hdr, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Cache-Control"
                          value={hdr.key}
                          onChange={(e) => handleUpdateHeader(idx, e.target.value, hdr.value)}
                          className="flex-1 bg-slate-950 px-2 py-1 rounded border border-slate-800 text-[10px]"
                        />
                        <input
                          type="text"
                          placeholder="e.g. no-cache"
                          value={hdr.value}
                          onChange={(e) => handleUpdateHeader(idx, hdr.key, e.target.value)}
                          className="flex-1 bg-slate-950 px-2 py-1 rounded border border-slate-800 text-[10px]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveHeader(idx)}
                          className="p-1.5 hover:text-rose-400 text-slate-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom Simulated Response JSON Area */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-400 text-[11px] font-semibold">RESPONSE BODY (JSON TEMPLATE)</label>
                    <span className="text-[10px] text-slate-500 font-mono">Supports interpolation: {"{{params.id}}"}</span>
                  </div>

                  <textarea
                    rows={8}
                    value={responseBody}
                    onChange={(e) => handleBodyChange(e.target.value)}
                    className="w-full bg-slate-950 px-3 py-2 border border-slate-850 rounded-lg text-slate-100 placeholder-slate-600 text-[11px] font-mono focus:outline-none focus:border-indigo-500 resize-none"
                  />

                  {jsonError && (
                    <div className="mt-1 flex items-start gap-1 p-2 bg-red-950/20 text-rose-400 rounded-lg border border-red-900/30 text-[9px] font-sans">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5" />
                      <div>
                        <span className="font-bold">Invalid Mock JSON Object template:</span> {jsonError}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/60 mt-4">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 bg-slate-950 text-slate-400 hover:text-white rounded-lg border border-slate-850 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg cursor-pointer transition-all"
                  >
                    {editingId ? "Save Changes" : "Create Endpoint"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
