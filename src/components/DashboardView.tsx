import React, { useState } from "react";
import { Project } from "../types";
import { Search, Plus, Trash2, Edit2, Calendar, Folder, ArrowRight, Sparkles, Loader2, RefreshCw } from "lucide-react";

interface DashboardViewProps {
  projects: Project[];
  onCreateProject: (name: string, description: string) => Promise<void>;
  onEditProject: (id: string, name: string, description: string) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onSelectProject: (projectId: string) => void;
  onOpenAiGenerator: () => void;
  isLoading: boolean;
}

export default function DashboardView({
  projects,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onSelectProject,
  onOpenAiGenerator,
  isLoading
}: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // New project dialog state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit project state
  const [editProjectId, setEditProjectId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination calculate
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage) || 1;
  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenCreateDir = () => {
    setNewName("");
    setNewDesc("");
    setIsCreateOpen(true);
  };

  const handlSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsSubmitting(true);
    try {
      await onCreateProject(newName, newDesc);
      setIsCreateOpen(false);
    } catch (err: any) {
      alert(err.message || "Failed to create project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (p: Project) => {
    setEditProjectId(p.id);
    setEditName(p.name);
    setEditDesc(p.description);
  };

  const handleCancelEdit = () => {
    setEditProjectId(null);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim()) return;
    try {
      await onEditProject(id, editName, editDesc);
      setEditProjectId(null);
    } catch (err: any) {
      alert(err.message || "Failed to edit project.");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete project "${name}"? This will delete all mock endpoints and stored request history for this project.`)) {
      try {
        await onDeleteProject(id);
        // adjust page if items empty
        if (paginatedProjects.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (err: any) {
        alert("Failed to delete project.");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper header action controller */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold font-sans text-white">Your Mock API Projects</h1>
          <p className="text-slate-400 text-xs mt-1">Manage mock environments, API authentication keys, and inspect traffic.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Automated Developer Generator Builder button */}
          <button
            onClick={onOpenAiGenerator}
            className="px-4 py-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 hover:from-indigo-400 hover:to-purple-500 rounded-xl text-white text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-900/20"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
            <span>Generate API Gateway</span>
          </button>
        </div>
      </div>

      {/* Search and Filters panel */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/40 backdrop-blur-md p-4 rounded-xl border border-slate-800/80">
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search project name or description..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-slate-950/60 text-slate-100 placeholder-slate-500 text-xs rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500 transition-all font-sans"
          />
        </div>

        <div className="text-xs text-slate-500 font-sans flex items-center gap-2">
          <span>Total projects in space:</span>
          <span className="font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            {projects.length}
          </span>
        </div>
      </div>

      {/* Modal overlays for Create */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-[20px] max-w-md w-full p-6 shadow-2xl relative text-left">
            <h3 className="text-md font-bold text-white mb-2">Create Sandbox Project</h3>
            <p className="text-slate-400 text-xs mb-4">Initialize an isolated workspace. You will be able to customize paths and simulate JSON templates instantly.</p>
            
            <form onSubmit={handlSubmitCreate} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs mb-1 font-semibold">Project Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stripe Sync Platform"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950/80 rounded-lg border border-slate-850 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1 font-semibold">Description</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Core microservices simulation endpoint catalog for testing order placement queues."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950/80 rounded-lg border border-slate-850 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 bg-slate-950 text-slate-400 hover:text-white text-xs font-semibold rounded-lg border border-slate-850 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create Project</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Loader */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 space-y-2">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <span className="text-xs">Loading api directories from server...</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-[20px] border border-dashed border-slate-800">
          <Folder className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-white font-semibold text-sm">No Projects Formed Yet</h3>
          <p className="text-slate-500 text-xs max-w-sm mx-auto mt-1 mb-5">Create a blank project or use our advanced auto-generator to deploy complete gateway services instantly.</p>
          <div className="flex justify-center gap-3">
            <button
              onClick={onOpenAiGenerator}
              className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-lg text-xs cursor-pointer flex items-center gap-1.5 shadow"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
              Auto-Deploy Gateway
            </button>
            <button
              onClick={handleOpenCreateDir}
              className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white font-semibold rounded-lg text-xs cursor-pointer"
            >
              Create Blank Project
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Main List grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedProjects.map((project) => {
              const isEditing = editProjectId === project.id;
              
              return (
                <div
                  key={project.id}
                  className="rounded-[20px] bg-slate-900/60 backdrop-blur-md border border-slate-800/80 hover:border-indigo-500/30 transition-all shadow-md hover:shadow-lg flex flex-col justify-between overflow-hidden group min-h-[220px]"
                >
                  <div className="p-5 space-y-3 text-left">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-extrabold text-xs">
                          {project.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-slate-500 font-mono text-[9px]">ID: {project.id}</p>
                        </div>
                      </div>
                      
                      {/* CRUD controls (disabled to maintain the unique co-6k environment) */}
                      <div className="flex items-center gap-1.5 opacity-40">
                        <span className="text-[10px] font-mono select-none px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase tracking-widest border border-slate-700/60">LOCKED</span>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2 pt-2 text-left">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-2 py-1 bg-slate-950 text-slate-100 text-xs border border-slate-800 rounded focus:outline-none focus:border-indigo-500"
                        />
                        <textarea
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          rows={2}
                          className="w-full px-2 py-1 bg-slate-950 text-slate-100 text-xs border border-slate-800 rounded focus:outline-none focus:border-indigo-500 resize-none"
                        />
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={handleCancelEdit}
                            className="px-2 py-1 bg-slate-800 text-slate-400 rounded hover:text-white text-[10px] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveEdit(project.id)}
                            className="px-2 py-1 bg-indigo-500 text-white rounded hover:bg-indigo-400 text-[10px] cursor-pointer font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1 block text-left">
                          {project.name}
                        </h4>
                        <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 block text-left">
                          {project.description || "No customized details generated. Standard sandbox mock API catalog."}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Footing actions */}
                  {!isEditing && (
                    <div className="px-5 py-3 border-t border-slate-800/60 bg-slate-950/20 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3 text-slate-600" />
                        {new Date(project.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>

                      <button
                        onClick={() => onSelectProject(project.id)}
                        className="px-2.5 py-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 hover:scale-[1.03] transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <span>Build mock API</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination bar template */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-6 font-sans">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-3 py-1 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded text-xs disabled:opacity-30 cursor-pointer"
              >
                Previous
              </button>
              <div className="text-xs text-slate-400">
                Page <span className="font-bold text-indigo-400">{currentPage}</span> of{" "}
                <span className="font-bold">{totalPages}</span>
              </div>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-3 py-1 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded text-xs disabled:opacity-30 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
