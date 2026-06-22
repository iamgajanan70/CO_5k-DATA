import React, { useState, useEffect } from "react";
import { Project, Endpoint, HeaderPair } from "../types";
import { Play, Copy, Check, Send, Plus, Trash2, KeyRound, AlertCircle, RefreshCw, Layers, Terminal, BookOpen, Clock, Cpu } from "lucide-react";

interface PlaygroundViewProps {
  projects: Project[];
  endpoints: Endpoint[];
  onSelectProject: (id: string) => void;
  selectedProjectId: string;
}

export default function PlaygroundView({
  projects,
  endpoints,
  onSelectProject,
  selectedProjectId
}: PlaygroundViewProps) {
  // Playground state
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'>('GET');
  const [url, setUrl] = useState("");
  const [headers, setHeaders] = useState<HeaderPair[]>([
    { key: "Content-Type", value: "application/json" }
  ]);
  const [requestBody, setRequestBody] = useState("");
  
  // Selection Helper
  const [selectedEndpointId, setSelectedEndpointId] = useState("");

  // Sending State
  const [isSending, setIsSending] = useState(false);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<HeaderPair[]>([]);
  const [responseBody, setResponseBody] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // Sync projects drop down
  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  // Generate URL based on selected project
  useEffect(() => {
    if (selectedProjectId) {
      setUrl(`${window.location.protocol}//${window.location.host}/api/mock/${selectedProjectId}`);
      setSelectedEndpointId("");
    }
  }, [selectedProjectId]);

  // Sync endpoint details on selection change
  const handleEndpointSelectChange = (id: string) => {
    setSelectedEndpointId(id);
    const ep = endpoints.find((e) => e.id === id);
    if (ep) {
      setMethod(ep.method);
      const hostUrl = `${window.location.protocol}//${window.location.host}/api/mock/${selectedProjectId}`;
      setUrl(hostUrl + ep.path);
      
      // Load body & headers defaults
      setRequestBody(ep.responseBody && ep.method !== "GET" ? ep.responseBody : "");
      
      // Auto-populate auth if required
      if (ep.isAuthRequired) {
        setHeaders([
          { key: "Content-Type", value: "application/json" },
          { key: "Authorization", value: "Bearer sk_forge_store_sandbox_key" }
        ]);
      } else {
        setHeaders([{ key: "Content-Type", value: "application/json" }]);
      }
    }
  };

  const handleAddHeader = () => {
    setHeaders([...headers, { key: "", value: "" }]);
  };

  const handleUpdateHeader = (index: number, key: string, value: string) => {
    const updated = [...headers];
    updated[index] = { key, value };
    setHeaders(updated);
  };

  const handleRemoveHeader = (index: number) => {
    setHeaders(headers.filter((_, idx) => idx !== index));
  };

  // Perform a real HTTP exchange on the mock database router!
  const handleSendRequest = async () => {
    setIsSending(true);
    setResponseStatus(null);
    setResponseTime(null);
    setResponseBody("");
    setResponseHeaders([]);

    const startTime = Date.now();

    const fetchHeaders: Record<string, string> = {};
    headers.forEach((h) => {
      if (h.key.trim()) fetchHeaders[h.key.trim()] = h.value;
    });

    try {
      const options: RequestInit = {
        method,
        headers: fetchHeaders,
        body: method !== "GET" && requestBody.trim() ? requestBody.trim() : undefined
      };

      const response = await fetch(url, options);
      const duration = Date.now() - startTime;
      
      const statusText = response.status;
      setResponseStatus(statusText);
      setResponseTime(duration);

      // Extract Headers
      const resHeadersList: HeaderPair[] = [];
      response.headers.forEach((val, key) => {
        resHeadersList.push({ key, value: val });
      });
      setResponseHeaders(resHeadersList);

      // Parse JSON safely
      const txt = await response.text();
      try {
        const json = JSON.parse(txt);
        setResponseBody(JSON.stringify(json, null, 2));
      } catch (err) {
        setResponseBody(txt);
      }
    } catch (err: any) {
      const duration = Date.now() - startTime;
      setResponseStatus(500);
      setResponseTime(duration);
      setResponseBody(JSON.stringify({
        error: "Network Fetch Failure",
        message: err.message || "An atypical connectivity error occurred while forwarding the request.",
        instructions: "Verify endpoint URL is formatted correctly."
      }, null, 2));
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyRep = () => {
    navigator.clipboard.writeText(responseBody);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getStatusColor = (status: number) => {
    if (status < 200) return "text-teal-400";
    if (status < 300) return "text-emerald-400";
    if (status < 400) return "text-cyan-400";
    if (status < 500) return "text-amber-400";
    return "text-rose-400";
  };

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white">Interactive Sandbox Playground</h1>
          <p className="text-slate-400 text-xs mt-1">Simulate REST HTTP exchanges in real time. Send custom headers, authorization Bearer tokens, or JSON bodies.</p>
        </div>
      </div>

      {/* Selectors workspace */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/30 border border-slate-800/80 p-4 rounded-xl">
        {/* Project Dropdown */}
        <div>
          <label className="block text-slate-400 text-[10px] uppercase tracking-wider mb-1 font-semibold">Active Project Space</label>
          <select
            value={selectedProjectId}
            onChange={(e) => onSelectProject(e.target.value)}
            className="w-full py-2 px-3 bg-slate-950 text-slate-100 text-xs border border-slate-800 rounded-lg focus:outline-none cursor-pointer"
          >
            <option value="" disabled>-- Choose a Project --</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Dynamic route drop down auto selector */}
        <div>
          <label className="block text-slate-400 text-[10px] uppercase tracking-wider mb-1 font-semibold">Pre-fill Defined Endpoint</label>
          <select
            disabled={!selectedProjectId}
            value={selectedEndpointId}
            onChange={(e) => handleEndpointSelectChange(e.target.value)}
            className="w-full py-2 px-3 bg-slate-950 disabled:opacity-40 text-slate-100 text-xs border border-slate-800 rounded-lg focus:outline-none cursor-pointer"
          >
            <option value="">-- Choose custom defined API path to autofill --</option>
            {endpoints.map((ep) => (
              <option key={ep.id} value={ep.id}>
                [{ep.method}] {ep.path} - {ep.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* URL address launcher bar */}
      <div className="flex flex-col sm:flex-row items-stretch gap-2">
        <select
          value={method}
          onChange={(e: any) => setMethod(e.target.value)}
          className="bg-slate-900 border border-slate-800 text-indigo-400 font-mono font-bold text-xs px-4 py-2 sm:py-0.5 rounded-xl focus:outline-none"
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>

        <input
          type="text"
          placeholder="https://co-6k.io/api/mock/project-id/users"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 bg-slate-950 border border-slate-800 px-4 py-2 text-xs font-mono text-cyan-400 rounded-xl focus:outline-none focus:border-indigo-500 text-left select-all"
        />

        <button
          onClick={handleSendRequest}
          disabled={isSending || !url.trim()}
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs text-white font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all shrink-0 shadow-lg shadow-indigo-900/10"
        >
          {isSending ? (
            <>
              <RefreshCw className="w-4.5 h-4.5 animate-spin text-white" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5 fill-white text-white" />
              <span>Send Request</span>
            </>
          )}
        </button>
      </div>

      {/* Core split panel: console editor / sandbox inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-12">
        {/* Left Side: Request payloads settings */}
        <div className="p-5 rounded-[20px] bg-slate-900/40 backdrop-blur-md border border-slate-800/80 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-[10px] text-indigo-400 font-mono tracking-wider font-bold block select-none uppercase">Request headers & payload parameters</span>
            
            {/* Headers configuration list */}
            <div className="space-y-2 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-semibold font-sans">HTTP HEADERS LIST</span>
                <button
                  type="button"
                  onClick={handleAddHeader}
                  className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold"
                >
                  + Header Key
                </button>
              </div>

              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {headers.map((hdr, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Key e.g. Authorization"
                      value={hdr.key}
                      onChange={(e) => handleUpdateHeader(idx, e.target.value, hdr.value)}
                      className="flex-1 bg-slate-950 border border-slate-850 rounded px-2.5 py-1 text-[10px] text-slate-100 font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Value e.g. Bearer sk_xxxx"
                      value={hdr.value}
                      onChange={(e) => handleUpdateHeader(idx, hdr.key, e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-850 rounded px-2.5 py-1 text-[10px] text-slate-300 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveHeader(idx)}
                      className="p-1 hover:text-rose-400 text-slate-650 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Payload body text area */}
            {method !== "GET" && (
              <div className="space-y-2 text-left pt-2 border-t border-slate-850">
                <span className="text-[10px] text-slate-400 font-semibold font-sans">RAW REQUEST BODY (JSON VERB PAYLOAD)</span>
                <textarea
                  rows={6}
                  placeholder={`{\n  "name": "Custom Post",\n  "views": 4022\n}`}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-[11px] font-mono focus:outline-none resize-none text-slate-100"
                />
              </div>
            )}
          </div>

          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850/80 text-left space-y-1 mt-6">
            <span className="text-[9px] text-indigo-400 font-mono block font-bold">PLAYGROUND ASSISTANCE</span>
            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Since VDF Computer features standard live route bindings, sending key headers automatically logs them. Any dynamic path wildcards like <code className="text-cyan-300 font-mono">:id</code> can be typed with actual values directly in the URL input.
            </p>
          </div>
        </div>

        {/* Right Side: Response display */}
        <div className="p-5 rounded-[20px] bg-slate-900/40 backdrop-blur-md border border-slate-800/80 flex flex-col justify-between h-[510px]">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-indigo-400 font-mono tracking-wider font-bold uppercase">Mock engine response inspector</span>
              
              {/* Timing metrics */}
              {responseTime !== null && (
                <div className="flex items-center gap-3 text-[10px] font-mono">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {responseTime} ms
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="font-bold flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    {responseHeaders.length} Header(s)
                  </span>
                </div>
              )}
            </div>

            {responseStatus !== null ? (
              <div className="space-y-3">
                {/* Status and title display */}
                <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-850 font-mono">
                  <span className="text-slate-400">Response Status:</span>
                  <span className={`font-extrabold tracking-wide ${getStatusColor(responseStatus)}`}>
                    {responseStatus} {responseStatus >= 200 && responseStatus < 300 ? "OK / SUCCESS" : responseStatus === 401 ? "UNAUTHORIZED" : "RESPONSE COMPLETED"}
                  </span>
                </div>

                {/* Preformatted body */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] text-slate-500 font-mono text-left block">BODY PARSED OUTPUT</span>
                    <button
                      onClick={handleCopyRep}
                      disabled={!responseBody}
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span className="text-[10px]">Copy payload</span>
                    </button>
                  </div>
                  
                  <pre className="p-3 bg-slate-950 font-mono text-[10px] text-slate-300 overflow-x-auto text-left rounded-lg h-56 border border-slate-855 leading-relaxed">
                    {responseBody || "No payload returned."}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="h-80 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-slate-600 font-sans space-y-2">
                <Terminal className="w-10 h-10 text-slate-700 animate-pulse" />
                <h4 className="text-xs font-semibold text-slate-400">Waiting for Request</h4>
                <p className="text-[10px] text-slate-550 max-w-xs mx-auto text-center px-4">Initialize parameters or click &quot;Pre-fill Defined Endpoint&quot; and click Send Request to query details.</p>
              </div>
            )}
          </div>

          {/* Quick tabs response headers list */}
          {responseStatus !== null && responseHeaders.length > 0 && (
            <div className="border-t border-slate-800 pt-3 text-left">
              <span className="text-[9px] text-slate-500 font-mono block mb-1">INCOMING HEADERS EXPOSED</span>
              <div className="bg-slate-950/45 rounded p-2 border border-slate-850/60 max-h-16 overflow-y-auto text-[8px] space-y-1 font-mono text-slate-400">
                {responseHeaders.map((hdr, idx) => (
                  <div key={idx} className="flex justify-between border-b border-slate-900 pb-0.5">
                    <span>{hdr.key}:</span>
                    <span className="text-slate-300 break-all">{hdr.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
