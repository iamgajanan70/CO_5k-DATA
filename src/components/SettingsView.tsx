import React, { useState, useEffect } from "react";
import { Project, ApiKey, UserProfile } from "../types";
import { KeyRound, Plus, Trash2, ShieldCheck, ShieldAlert, Copy, Check, Save, User, Mail, Sparkles, Loader2, RefreshCw } from "lucide-react";

interface SettingsViewProps {
  projects: Project[];
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  apiKeys: ApiKey[];
  onAddApiKey: (projectId: string, name: string) => Promise<any>;
  onToggleApiKey: (id: string) => Promise<any>;
  onDeleteApiKey: (id: string) => Promise<any>;
  profile: UserProfile;
  onUpdateProfile: (email: string, username: string) => Promise<any>;
}

export default function SettingsView({
  projects,
  selectedProjectId,
  onSelectProject,
  apiKeys,
  onAddApiKey,
  onToggleApiKey,
  onDeleteApiKey,
  profile,
  onUpdateProfile
}: SettingsViewProps) {
  // Profile Form States
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [editSuccess, setEditSuccess] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Key creation states
  const [newKeyName, setNewKeyName] = useState("");
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setEmail(profile.email);
      setUsername(profile.username);
      setAvatar(profile.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150");
    }
  }, [profile]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setEditSuccess(false);
    try {
      await onUpdateProfile(email, username);
      setEditSuccess(true);
      setTimeout(() => setEditSuccess(false), 3000);
    } catch (err) {
      alert("Failed to update profile.");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) {
      alert("Please select an active project space before generating credentials keys.");
      return;
    }
    if (!newKeyName.trim()) return;
    
    setIsCreatingKey(true);
    try {
      await onAddApiKey(selectedProjectId, newKeyName.trim());
      setNewKeyName("");
    } catch (err: any) {
      alert(err.message || "Failed to generate security token key.");
    } finally {
      setIsCreatingKey(false);
    }
  };

  const handleCopyKeyVal = (id: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 1500);
  };

  const handleToggle = async (id: string) => {
    try {
      await onToggleApiKey(id);
    } catch (e) {
      alert("Failed to toggle state.");
    }
  };

  const handleDeleteKey = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to permanently delete credentials key "${name}"? Endpoint authorizations with this key will start failing immediately.`)) {
      try {
        await onDeleteApiKey(id);
      } catch (e) {
        alert("Failed to delete key.");
      }
    }
  };

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto font-sans text-xs">
      {/* Upper header */}
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-indigo-400" />
          Settings & Credential Keys
        </h1>
        <p className="text-slate-400 text-xs mt-1">Configure profile handles, generate sk_forge_ dynamic keys, and secure mock endpoint accesses.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
        {/* Profile Card Left */}
        <div className="col-span-1 p-5 rounded-[20px] bg-slate-900/40 backdrop-blur-md border border-slate-800/80 space-y-4 text-left self-start">
          <span className="text-[10px] text-indigo-400 font-mono tracking-wider block font-bold select-none uppercase mb-2">UserProfile Panel</span>
          
          <div className="flex flex-col items-center text-center space-y-2 py-4">
            <img
              src={avatar}
              alt="Avatar Profile"
              className="w-16 h-16 rounded-full border-2 border-indigo-500 shadow-lg shadow-indigo-950/20 bg-slate-950"
            />
            <div>
              <h4 className="text-sm font-bold text-white">{username || "Dev Architect"}</h4>
              <p className="text-[10px] text-slate-500 font-mono">{email || "forge@mockforge.ai"}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-3 font-sans">
            <div>
              <label className="block text-slate-400 text-[10px] mb-1 font-bold">Email Handle</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-2.5 flex items-center text-slate-500">
                  <Mail className="w-3.5 h-3.5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-950 text-slate-200 text-xs rounded border border-slate-850 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 text-[10px] mb-1 font-bold">Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-2.5 flex items-center text-slate-500">
                  <User className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-950 text-slate-200 text-xs rounded border border-slate-850 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 rounded text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer transition-all mt-4"
            >
              {isUpdatingProfile ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Profile</span>
                </>
              )}
            </button>

            {editSuccess && (
              <p className="text-[9px] text-emerald-400 text-center font-bold">✓ Profile updated successfully!</p>
            )}
          </form>
        </div>

        {/* API keys Right panel */}
        <div className="col-span-1 md:col-span-2 p-5 rounded-[20px] bg-slate-900/40 backdrop-blur-md border border-slate-800/80 text-left space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/80 pb-3 gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Project API Tokens</h3>
              <p className="text-slate-500 text-[10px] mt-0.5">Authorizations key validator table.</p>
            </div>

            {/* Selection project box */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400">Target Project:</span>
              <select
                value={selectedProjectId}
                onChange={(e) => onSelectProject(e.target.value)}
                className="py-1 px-2.5 bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg cursor-pointer"
              >
                <option value="" disabled>-- Select Workspace --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* New key form constructor */}
          {selectedProjectId ? (
            <form onSubmit={handleGenerateKey} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="e.g. Production Webhook Authorized Client"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg focus:outline-none text-[11px]"
              />
              <button
                type="submit"
                disabled={isCreatingKey}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-505 disabled:opacity-40 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {isCreatingKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-4 h-4" />}
                <span>Generate Key</span>
              </button>
            </form>
          ) : (
            <div className="p-3 bg-indigo-950/20 text-indigo-300 rounded-lg border border-indigo-900/30 font-sans text-[10px]">
              Select a project from the top right selector to manage and generate credential tokens for validating secure API requests.
            </div>
          )}

          {/* Keys list element */}
          {selectedProjectId && (
            <div className="space-y-3 pt-2">
              {apiKeys.length === 0 ? (
                <div className="py-12 border border-dashed border-slate-800 rounded-xl text-center text-slate-500">
                  <KeyRound className="w-7 h-7 text-slate-700 mx-auto mb-2" />
                  <p className="font-semibold text-slate-450 font-sans">No API Keys Generated</p>
                  <p className="text-[10px] text-slate-550 max-w-xs mx-auto mt-0.5">Generate a key above to authorize secured routes inside this project.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {apiKeys.map((key) => (
                    <div
                      key={key.id}
                      className="p-3 bg-slate-950 border border-slate-850/80 rounded-xl flex items-center justify-between gap-4 text-left font-mono"
                    >
                      <div className="space-y-1 truncate flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-bold font-sans text-xs">{key.name}</span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-sans font-bold flex items-center gap-0.5 ${
                            key.isEnabled
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-pulse"
                              : "bg-slate-800 text-slate-400"
                          }`}>
                            {key.isEnabled ? "ACTIVE" : "DISABLED"}
                          </span>
                        </div>
                        
                        {/* Hidden key view with interactive copy click */}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={key.key}
                            className="bg-transparent border-none text-[10px] text-cyan-400 font-mono truncate focus:outline-none w-56 select-all"
                          />
                          <button
                            onClick={() => handleCopyKeyVal(key.id, key.key)}
                            className="text-slate-505 hover:text-white transition-colors cursor-pointer"
                            title="Copy API Token"
                          >
                            {copiedKeyId === key.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Toggle & delete */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggle(key.id)}
                          className={`px-2 py-1 text-[9px] font-sans font-semibold rounded-lg border transition-all cursor-pointer ${
                            key.isEnabled
                              ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                              : "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500"
                          }`}
                        >
                          {key.isEnabled ? "Disable Token" : "Enable Token"}
                        </button>
                        
                        <button
                          onClick={() => handleDeleteKey(key.id, key.name)}
                          className="p-1.5 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-slate-700 rounded transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
