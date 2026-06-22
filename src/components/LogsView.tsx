import React, { useState } from "react";
import { RequestLog } from "../types";
import { Terminal, Copy, Check, Trash2, Calendar, RefreshCw, Layers, Search, Filter, AlertCircle, Sparkles, Sliders } from "lucide-react";

interface LogsViewProps {
  logs: RequestLog[];
  onClearLogs: () => Promise<void>;
  onRefresh: () => void;
  isLoading: boolean;
}

export default function LogsView({ logs, onClearLogs, onRefresh, isLoading }: LogsViewProps) {
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchPath, setSearchPath] = useState<string>("");
  const [isCopiedId, setIsCopiedId] = useState<string | null>(null);

  const selectedLog = logs.find((l) => l.id === selectedLogId);

  const filteredLogs = logs.filter((l) => {
    const matchesPath = l.path.toLowerCase().includes(searchPath.toLowerCase());
    
    if (statusFilter === "ALL") return matchesPath;
    if (statusFilter === "SUCCESS") return matchesPath && l.responseStatus >= 200 && l.responseStatus < 300;
    if (statusFilter === "ERRORS") return matchesPath && l.responseStatus >= 400;
    if (statusFilter === "AUTH_FAIL") return matchesPath && l.responseStatus === 401;

    return matchesPath;
  });

  const getStatusColor = (status: number) => {
    if (status < 200) return "text-teal-400 bg-teal-500/10 border-teal-500/20";
    if (status < 300) return "text-emerald-400 bg-emerald-505/10 border-emerald-500/20";
    if (status < 400) return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
    if (status < 500) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  };

  const handleCopyBody = (txt: string, id: string) => {
    navigator.clipboard.writeText(txt);
    setIsCopiedId(id);
    setTimeout(() => setIsCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white font-sans">Live Endpoint Logs</h1>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-sans font-bold border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Live Stream Active
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-1">Real-time HTTP request-response tracking inspector. Capture detailed headers and simulated latency.</p>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
          <button
            onClick={onRefresh}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-850 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Force refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-indigo-400" : ""}`} />
          </button>

          <button
            onClick={onClearLogs}
            disabled={logs.length === 0}
            className="px-3 py-1.5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 text-rose-400 hover:text-rose-300 text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer transition-all disabled:opacity-30"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Filter and query layout bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-900/30 backdrop-blur-md p-4 rounded-xl border border-slate-800/85">
        <div className="relative md:col-span-2">
          <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Filter logs by incoming request path..."
            value={searchPath}
            onChange={(e) => setSearchPath(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-950/60 text-slate-200 placeholder-slate-600 text-xs rounded-lg border border-slate-800 focus:outline-none text-left"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 bg-slate-950/60 border border-slate-800 text-slate-300 text-xs rounded-lg focus:outline-none cursor-pointer"
          >
            <option value="ALL">ALL CODES</option>
            <option value="SUCCESS">2xx Successes</option>
            <option value="ERRORS">4xx / 5xx Failures</option>
            <option value="AUTH_FAIL">401 Unauthorized</option>
          </select>
        </div>

        <div className="flex items-center justify-end text-xs font-sans text-slate-500 pt-1">
          Showing {filteredLogs.length} of {logs.length} entries
        </div>
      </div>

      {/* Main Grid: Split panel on selection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Logs stream list table */}
        <div className={`lg:col-span-2 space-y-2 max-h-[600px] overflow-y-auto ${filteredLogs.length === 0 ? "h-64" : ""}`}>
          {filteredLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-[20px] bg-slate-900/10 text-slate-600 space-y-2 p-10 text-center">
              <Terminal className="w-8 h-8 text-slate-600" />
              <h4 className="text-xs text-slate-400 font-semibold font-sans">No Captured Requests Found</h4>
              <p className="text-[10px] text-slate-550 max-w-xs mx-auto">Make sure to send test HTTP cURL or playground calls to active mock URLs inside active projects.</p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isSelected = selectedLogId === log.id;
              
              return (
                <div
                  key={log.id}
                  onClick={() => setSelectedLogId(log.id)}
                  className={`p-3.5 rounded-[14px] border transition-all cursor-pointer text-left flex items-center justify-between gap-4 font-mono text-[11px] ${
                    isSelected
                      ? "bg-indigo-950/20 border-indigo-500 shadow-md shadow-indigo-950/10"
                      : "bg-slate-900/30 border-slate-800/80 hover:bg-slate-900/50"
                  }`}
                >
                  <div className="flex items-center gap-3 truncate min-w-0">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wider border ${getStatusColor(log.responseStatus)}`}>
                      {log.responseStatus}
                    </span>
                    <span className="font-bold text-slate-100 uppercase text-[10px] w-12">{log.method}</span>
                    <span className="text-slate-300 font-mono truncate">{log.path}</span>
                  </div>

                  <div className="flex items-center gap-3 text-right shrink-0">
                    <span className="text-slate-500 text-[10px]">
                      {log.responseTimeMs} ms
                    </span>
                    {log.isErrorSimulated && (
                      <span className="text-rose-400 font-sans text-[9px] font-bold bg-rose-500/10 border border-rose-500/20 px-1 py-0.5 rounded">
                        CHAOS
                      </span>
                    )}
                    <span className="text-[9px] text-slate-600 font-sans">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Live log Detail section (Drawer or side inspector panel) */}
        <div className="lg:col-span-1">
          {selectedLog ? (
            <div className="p-5 rounded-[20px] bg-slate-900/60 backdrop-blur-md border border-slate-800 flex flex-col justify-between h-[600px] text-xs font-mono overflow-y-auto">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div>
                    <h3 className="font-bold font-sans text-white text-sm">Request Details</h3>
                    <p className="text-[10px] text-slate-500 font-sans">Log Ref: {selectedLog.id.substring(0, 10)}</p>
                  </div>
                  <button
                    onClick={() => setSelectedLogId(null)}
                    className="text-slate-500 hover:text-white text-[10px]"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Status header blocks */}
                  <div className="grid grid-cols-2 gap-2 text-left bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                    <div>
                      <span className="text-[9px] text-slate-500 font-sans">HTTP VERB</span>
                      <p className="text-white font-extrabold tracking-wider mt-0.5 text-xs font-mono uppercase">{selectedLog.method}</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 font-sans">STATUS REPLY</span>
                      <p className={`font-mono font-bold mt-0.5 text-xs`}>
                        {selectedLog.responseStatus}
                      </p>
                    </div>
                    <div className="col-span-2 border-t border-slate-900/60 mt-1 pt-1.5">
                      <span className="text-[9px] text-slate-500 font-sans">LATENCY TIME</span>
                      <p className="text-indigo-400 font-bold mt-0.5 text-xs font-mono">{selectedLog.responseTimeMs} ms</p>
                    </div>
                  </div>

                  {/* Path logs details */}
                  <div className="text-left font-mono">
                    <span className="text-[9px] text-slate-500 font-sans font-bold">FULL INTERCEPTED ADDRESS</span>
                    <p className="text-cyan-300 break-all bg-slate-950/40 p-2 rounded border border-slate-850 font-mono text-[10px] mt-1 select-all">
                      {selectedLog.path}
                    </p>
                  </div>

                  {/* Query arguments parser if exists */}
                  {selectedLog.queryParams && Object.keys(selectedLog.queryParams).length > 0 && (
                    <div className="text-left">
                      <span className="text-[9px] text-slate-505 font-sans font-bold block mb-1">QUERY ARGS</span>
                      <div className="bg-slate-950/40 p-2 rounded border border-slate-850 text-[10px] space-y-1 font-mono">
                        {Object.entries(selectedLog.queryParams).map(([key, val]) => (
                          <div key={key} className="flex justify-between border-b border-slate-900/60 py-0.5">
                            <span className="text-slate-400">{key}:</span>
                            <span className="text-amber-300 break-all">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Headers list logs */}
                  <div className="text-left">
                    <span className="text-[9px] text-slate-550 font-sans font-bold block mb-1">INCOMING HEADERS</span>
                    <div className="bg-slate-950/40 p-2 rounded border border-slate-850 max-h-32 overflow-y-auto text-[9px] space-y-1 font-mono">
                      {Object.entries(selectedLog.requestHeaders).map(([key, val]) => (
                        <div key={key} className="flex justify-between border-b border-slate-900 pb-0.5">
                          <span className="text-slate-500">{key}:</span>
                          <span className="text-slate-300 truncate max-w-[150px]" title={val}>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Request Body parameters logs */}
                  {selectedLog.requestBody && (
                    <div className="text-left">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] text-slate-550 font-sans font-bold">REQUEST BODY PAYLOAD</span>
                        <button
                          onClick={() => handleCopyBody(selectedLog.requestBody, "req_body")}
                          className="p-1 text-slate-500 hover:text-white transition-colors cursor-pointer"
                        >
                          {isCopiedId === "req_body" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <pre className="p-3 bg-slate-950/80 rounded-lg text-[10px] text-slate-300 overflow-x-auto border border-slate-850 h-28 font-mono">
                        {selectedLog.requestBody}
                      </pre>
                    </div>
                  )}

                  <div className="text-[9px] text-slate-500 pt-2 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Logged on: {new Date(selectedLog.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850 mt-4">
                <button
                  onClick={() => handleCopyBody(JSON.stringify(selectedLog, null, 2), "all_log")}
                  className="w-full py-2 bg-slate-950 text-slate-400 border border-slate-800 hover:text-white rounded-lg cursor-pointer transition-all hover:bg-slate-900 hover:border-slate-700 text-xs text-center"
                >
                  {isCopiedId === "all_log" ? "Full details copied!" : "Copy complete log JSON"}
                </button>
              </div>
            </div>
          ) : (
            <div className="p-10 rounded-[20px] bg-slate-900/20 border border-dashed border-slate-800 flex flex-col items-center justify-center h-[500px] text-slate-500 text-center text-xs">
              <Terminal className="w-8 h-8 text-slate-700 animate-pulse mb-2" />
              <p className="font-semibold text-slate-450 font-sans text-xs">Select a request event to analyze the stack parameters, headers response, and latency times.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
