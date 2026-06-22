import React, { useState, useEffect } from "react";
import { WebhookSession, WebhookRequest } from "../types";
import { Webhook, Plus, Trash2, Copy, Check, ExternalLink, RefreshCw, Terminal, Calendar, Activity, Zap, Play, Loader2, Sparkles } from "lucide-react";

interface WebhooksViewProps {
  webhooks: WebhookSession[];
  onAddWebhook: (name: string) => Promise<any>;
  onDeleteWebhook: (id: string) => Promise<any>;
  onClearWebhookRequests: (id: string) => Promise<any>;
  onFetchRequests: (id: string) => Promise<WebhookRequest[]>;
}

export default function WebhooksView({
  webhooks,
  onAddWebhook,
  onDeleteWebhook,
  onClearWebhookRequests,
  onFetchRequests
}: WebhooksViewProps) {
  const [selectedWebhookId, setSelectedWebhookId] = useState("");
  const [webhookRequests, setWebhookRequests] = useState<WebhookRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<WebhookRequest | null>(null);
  
  // Creation States
  const [isCreating, setIsCreating] = useState(false);
  const [newWebhookName, setNewWebhookName] = useState("");
  
  // Loading & Copy States
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [isCopiedBucketId, setIsCopiedBucketId] = useState<string | null>(null);
  const [isCopiedPayload, setIsCopiedPayload] = useState(false);

  // Auto poll webhook requests every 2 seconds for high-fidelity real-time feel!
  useEffect(() => {
    let interval: any;
    if (selectedWebhookId) {
      // initial load
      setIsLoadingRequests(true);
      onFetchRequests(selectedWebhookId)
        .then((reqs) => {
          setWebhookRequests(reqs);
          setIsLoadingRequests(false);
          if (reqs.length > 0 && !selectedRequest) {
            setSelectedRequest(reqs[0]);
          }
        })
        .catch(() => setIsLoadingRequests(false));

      interval = setInterval(() => {
        onFetchRequests(selectedWebhookId)
          .then((reqs) => {
            setWebhookRequests(reqs);
            // Sync selected request reference in case list changes
            if (selectedRequest) {
              const current = reqs.find((r) => r.id === selectedRequest.id);
              if (current) setSelectedRequest(current);
            }
          });
      }, 2000);
    } else {
      setWebhookRequests([]);
      setSelectedRequest(null);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedWebhookId]);

  const handleCreateBucket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhookName.trim()) return;
    try {
      const added = await onAddWebhook(newWebhookName.trim());
      setNewWebhookName("");
      setIsCreating(false);
      setSelectedWebhookId(added.id);
    } catch (e) {
      alert("Failed to initialize webhook bucket.");
    }
  };

  const handleDeleteBucket = async (id: string) => {
    if (confirm("Are you sure you want to delete this Webhook Inspector workspace and all recorded payload entries?")) {
      try {
        await onDeleteWebhook(id);
        if (selectedWebhookId === id) {
          setSelectedWebhookId("");
        }
      } catch (e) {
        alert("Failed to delete bucket.");
      }
    }
  };

  const handleClearRequests = async (id: string) => {
    try {
      await onClearWebhookRequests(id);
      setWebhookRequests([]);
      setSelectedRequest(null);
    } catch (e) {
      alert("Failed to purge logs.");
    }
  };

  const handleCopyUrl = (id: string) => {
    const receiverUrl = `${window.location.protocol}//${window.location.host}/api/webhooks/${id}`;
    navigator.clipboard.writeText(receiverUrl);
    setIsCopiedBucketId(id);
    setTimeout(() => setIsCopiedBucketId(null), 1800);
  };

  const handleCopyBody = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setIsCopiedPayload(true);
    setTimeout(() => setIsCopiedPayload(false), 1500);
  };

  // Trigger simulated callback payload directly against our backend receiver!
  const handleSimulateInbound = async (actionType: "stripe" | "github" | "custom") => {
    if (!selectedWebhookId) return;
    const receiverUrl = `/api/webhooks/${selectedWebhookId}`;

    let body = {};
    let headers: Record<string, string> = { "Content-Type": "application/json" };

    if (actionType === "stripe") {
      headers["Stripe-Signature"] = "t=mock_timestamp,v1=mock_signature";
      body = {
        id: "evt_stripe_forge_" + Math.floor(Math.random() * 10000),
        object: "event",
        type: "customer.subscription.created",
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: "sub_1OpQ96KGjswS",
            customer: "cus_mock_982",
            plan: { id: "plan_enterprise_mock", amount: 1900 }
          }
        }
      };
    } else if (actionType === "github") {
      headers["X-GitHub-Event"] = "ping";
      body = {
        zen: "Responsive is better than fast.",
        hook_id: 10425022,
        hook: {
          type: "Repository",
          id: 10425022,
          active: true,
          events: ["push", "pull_request"]
        },
        repository: {
          id: 4210034,
          name: "co-6k-engine",
          full_name: "co-6k/co-6k-engine"
        }
      };
    } else {
      body = {
        status: "success",
        alert: "Security Alert Detected",
        payload: {
          ip: "192.168.1.1",
          country: "United States",
          matchedLogs: Math.floor(Math.random() * 150)
        }
      };
    }

    try {
      await fetch(receiverUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(body, null, 2)
      });
      // Fetch instantly rather than waiting for poller
      const fresh = await onFetchRequests(selectedWebhookId);
      setWebhookRequests(fresh);
      if (fresh.length > 0) setSelectedRequest(fresh[0]);
    } catch (err) {
      console.error(err);
    }
  };

  const activeWebhook = webhooks.find((w) => w.id === selectedWebhookId);

  return (
    <div className="space-y-6 text-left font-sans">
      {/* Header element */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white uppercase tracking-tight">Webhook Inspector</h1>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-sans font-bold border border-cyan-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Inspector Online
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-1">Deploy ephemeral endpoints to capture, log, and diagnose inbound third-party webhooks in real-time.</p>
        </div>

        <div>
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-xl text-white flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Inbound Link</span>
          </button>
        </div>
      </div>

      {/* Overlays create dialogue */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-[20px] max-w-sm w-full p-6 shadow-2xl text-left relative">
            <h3 className="text-md font-bold text-white mb-1">Create Webhook Receiver</h3>
            <p className="text-slate-400 text-xs mb-4">Generate a unique inspectable endpoint. Send arbitrary JSON payloads to this address.</p>
            
            <form onSubmit={handleCreateBucket} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-[10px] mb-1 font-bold">Bucket Identifier Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stripe Subscription Callbacks"
                  value={newWebhookName}
                  onChange={(e) => setNewWebhookName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 text-slate-100 text-xs border border-slate-850 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-2 bg-slate-950 text-slate-400 hover:text-white rounded-lg border border-slate-850 text-xs text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg cursor-pointer"
                >
                  Generate URL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main split work board */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left column: active Webhooks buckets selector */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-4 bg-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-[20px] text-left space-y-3">
            <span className="text-[10px] text-indigo-400 font-mono tracking-wider block font-bold select-none uppercase">ACTIVE URL RECEIVERS</span>
            
            {webhooks.length === 0 ? (
              <p className="text-[11px] text-slate-500 font-sans leading-relaxed">No Webhook Inspectors designed. Design one to receive test events.</p>
            ) : (
              <div className="space-y-1 max-h-[460px] overflow-y-auto">
                {webhooks.map((wh) => (
                  <div
                    key={wh.id}
                    className={`p-2.5 rounded-lg border transition-all cursor-pointer flex justify-between items-center text-xs group ${
                      selectedWebhookId === wh.id
                        ? "bg-slate-950 border-indigo-500 text-indigo-400"
                        : "bg-slate-900/30 border-transparent text-slate-300 hover:bg-slate-950 hover:text-white"
                    }`}
                    onClick={() => setSelectedWebhookId(wh.id)}
                  >
                    <div className="truncate min-w-0 pr-2">
                      <p className="font-bold font-sans truncate">{wh.name}</p>
                      <p className="text-[9px] text-slate-500 font-mono truncate">{wh.id}</p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteBucket(wh.id);
                      }}
                      className="p-1 text-slate-500 hover:text-rose-400 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Columns: Requests payload history & details */}
        <div className="lg:col-span-3">
          {selectedWebhookId && activeWebhook ? (
            <div className="space-y-5">
              {/* Receiver address link block */}
              <div className="p-5 bg-slate-900/40 backdrop-blur-md rounded-[20px] border border-slate-800 space-y-4 text-left">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">{activeWebhook.name} Inspector</h3>
                    <p className="text-[10px] text-slate-500 font-mono">Receiver Base URL: /api/webhooks/{activeWebhook.id}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleClearRequests(activeWebhook.id)}
                      disabled={webhookRequests.length === 0}
                      className="px-2.5 py-1 text-slate-400 hover:text-rose-400 disabled:opacity-30 border border-slate-800 hover:border-slate-700 bg-slate-950/20 text-[10.5px] rounded-lg transition-colors cursor-pointer"
                    >
                      Purge History
                    </button>
                  </div>
                </div>

                {/* Copiable URL box */}
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="px-2 py-0.5 rounded text-[9px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 font-mono">POST</span>
                    <input
                      type="text"
                      readOnly
                      value={`${window.location.protocol}//${window.location.host}/api/webhooks/${activeWebhook.id}`}
                      className="bg-transparent border-none text-xs font-mono text-cyan-400 flex-1 min-w-0 select-all focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleCopyUrl(activeWebhook.id)}
                      className="p-1 px-2.5 text-slate-400 hover:text-white bg-slate-905 border border-slate-800 hover:border-slate-700 rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      {isCopiedBucketId === activeWebhook.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Simulate callback section */}
                <div className="pt-3 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                      SIMULATE INBOUND:
                    </span>
                    <button
                      onClick={() => handleSimulateInbound("stripe")}
                      className="px-2.5 py-1 bg-slate-950 hover:bg-slate-850 text-indigo-400 hover:text-indigo-300 border border-slate-850 rounded-lg text-[10px] font-sans font-semibold cursor-pointer"
                    >
                      Stripe Event
                    </button>
                    <button
                      onClick={() => handleSimulateInbound("github")}
                      className="px-2.5 py-1 bg-slate-950 hover:bg-slate-850 text-purple-400 hover:text-purple-300 border border-slate-850 rounded-lg text-[10px] font-sans font-semibold cursor-pointer"
                    >
                      GitHub Ping
                    </button>
                    <button
                      onClick={() => handleSimulateInbound("custom")}
                      className="px-2.5 py-1 bg-slate-950 hover:bg-slate-850 text-cyan-400 hover:text-cyan-300 border border-slate-850 rounded-lg text-[10px] font-sans font-semibold cursor-pointer"
                    >
                      Custom Auth Event
                    </button>
                  </div>
                </div>
              </div>

              {/* Inspector panel output grids */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[460px]">
                {/* Captured webhook calls list */}
                <div className="bg-slate-900/30 rounded-[20px] border border-slate-800 p-4 overflow-y-auto space-y-2 text-left h-full">
                  <span className="text-[10px] text-indigo-400 font-mono block font-bold uppercase mb-2">Recorded event callbacks ({webhookRequests.length})</span>
                  
                  {isLoadingRequests ? (
                    <div className="h-44 flex items-center justify-center text-slate-650">
                      <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                    </div>
                  ) : webhookRequests.length === 0 ? (
                    <div className="pt-20 text-center text-slate-500 font-sans text-xs">
                      <Activity className="w-7 h-7 mx-auto mb-2 text-slate-700 animate-pulse" />
                      <p className="font-semibold text-slate-450">Waiting for first callback...</p>
                      <p className="text-[10px] text-slate-550 max-w-xs mx-auto mt-1">Copy URL and trigger your simulated event inside GitHub or CLI terminal.</p>
                    </div>
                  ) : (
                    webhookRequests.map((whr) => {
                      const isSelected = selectedRequest?.id === whr.id;
                      
                      return (
                        <div
                          key={whr.id}
                          className={`p-3 rounded-xl border cursor-pointer font-mono text-[10.5px] text-left flex items-center justify-between gap-3 ${
                            isSelected
                              ? "bg-indigo-950/20 border-indigo-500"
                              : "bg-slate-950/40 border-slate-850/80 hover:bg-slate-950/60"
                          }`}
                          onClick={() => setSelectedRequest(whr)}
                        >
                          <div className="truncate min-w-0 text-slate-200">
                            <span className="text-[9px] bg-slate-800 text-slate-300 font-bold px-1.5 py-0.5 rounded mr-2 uppercase">
                              {whr.method}
                            </span>
                            <span className="text-cyan-300 font-sans font-bold">IP: {whr.ipAddress || "180.14"}</span>
                          </div>
                          
                          <div className="text-[8.5px] text-slate-650 font-sans">
                            {new Date(whr.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Inspecting single callback details JSON */}
                <div className="bg-slate-900/30 rounded-[20px] border border-slate-800 p-4 h-full flex flex-col justify-between">
                  {selectedRequest ? (
                    <div className="space-y-4 text-left flex-1 flex flex-col justify-between h-full overflow-y-auto">
                      <div>
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                          <div>
                            <span className="text-[9px] text-indigo-400 font-mono font-bold block">INSPECTED HEADERS</span>
                          </div>
                          <span className="text-[8.5px] text-slate-600 font-mono">Origin: {selectedRequest.ipAddress || "Localhost"}</span>
                        </div>

                        {/* Headers inspector */}
                        <div className="bg-slate-950/60 border border-slate-850 rounded p-2 text-[9px] font-mono font-slate-400 space-y-1.5 max-h-24 overflow-y-auto mb-3">
                          {Object.entries(selectedRequest.headers).map(([k, v]) => (
                            <div key={k} className="flex justify-between border-b border-slate-900 pb-0.5">
                              <span className="text-slate-550 uppercase font-sans text-[8px] tracking-wider">{k}:</span>
                              <span className="text-slate-200 truncate max-w-[150px]">{v}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[9px] text-indigo-400 font-mono block font-bold">PAYLOAD RECEIVED</span>
                          <button
                            onClick={() => handleCopyBody(selectedRequest.body)}
                            className="text-slate-500 hover:text-white hover:scale-[1.02] cursor-pointer"
                          >
                            {isCopiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        {/* Preformatted body */}
                        <pre className="p-3 bg-slate-950 text-slate-300 font-mono text-[9px] leading-relaxed border border-slate-850 rounded-lg overflow-x-auto h-[180px] text-left select-all">
                          {selectedRequest.body || "No payload arguments inside delivery."}
                        </pre>
                      </div>

                      <div className="text-[8.5px] text-slate-600 pt-3 border-t border-slate-850 font-sans flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3" />
                        Captured: {new Date(selectedRequest.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-slate-500 h-full text-center text-xs">
                      <Terminal className="w-8 h-8 text-slate-700 animate-pulse mb-1.5" />
                      <p className="font-semibold text-slate-450 font-sans">Inspect Payload</p>
                      <p className="text-[9px] text-slate-550 max-w-xs mt-0.5">Select a logged webhook delivery on the left to extract parsed JSON hierarchies, authentication signatures, and timestamp headers.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 bg-slate-900/10 rounded-[20px] border border-dashed border-slate-850 text-center text-slate-500">
              <Webhook className="w-12 h-12 text-slate-755 mx-auto mb-3 animate-pulse" />
              <h3 className="text-white font-semibold text-sm">Deploy Webhook Inspector</h3>
              <p className="text-slate-500 text-xs max-w-sm mx-auto mt-1 mb-5">Select an existing webhook inspector workspace on the left, or launch an ephemeral inspect link instantly.</p>
              <button
                onClick={() => setIsCreating(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg cursor-pointer"
              >
                Create Webhook Link
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
