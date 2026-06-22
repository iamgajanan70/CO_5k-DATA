import React from "react";
import { Sparkles, Blocks, Cloud, ShieldCheck, Zap, ArrowRight, Play, Check, Terminal, Heart } from "lucide-react";

interface LandingViewProps {
  onGetStarted: () => void;
  onNavigateToDocs: () => void;
}

export default function LandingView({ onGetStarted, onNavigateToDocs }: LandingViewProps) {
  return (
    <div className="relative text-slate-100 min-h-screen overflow-hidden">
      {/* Glow Effects in Background */}
      <div className="absolute top-1/4 left-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 -translate-y-1/2 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Hero Header Area */}
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-12 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6 shadow-lg shadow-indigo-900/10 animate-fade-in backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>Computer Engineering (CO) Department Gateway</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6 leading-tight max-w-4xl mx-auto">
          CO-6k <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">Enrollment Portal</span> & Sandbox
        </h1>

        <p className="text-slate-400 text-md sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
          Manage, verify, and simulate academic registries for the Computer Engineering (CO) student body. Query dynamic JSON datasets, test endpoint integrations, and explore professional academic sandbox tools.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={onGetStarted}
            className="px-6 py-3.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-[14px] text-white font-medium flex items-center gap-2 shadow-lg shadow-indigo-900/30 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            Enter Student Directory
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <button
            onClick={onNavigateToDocs}
            className="px-6 py-3.5 bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-[14px] font-medium flex items-center gap-2 backdrop-blur-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-slate-300 text-slate-300" />
            Read Endpoint Docs
          </button>
        </div>
      </div>

      {/* Interactive Visual Sandbox Section */}
      <div className="max-w-5xl mx-auto px-6 mb-20 relative z-10">
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-[20px] p-2 shadow-2xl overflow-hidden shadow-black/40">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-950/40 rounded-t-[18px]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-xs text-slate-500 font-mono ml-2">CO Enrollment Registry API Sandbox</span>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/10 text-indigo-400 font-mono flex items-center gap-1 border border-indigo-500/20">
              <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-ping" />
              PORTAL ACTIVE
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 bg-slate-950/60 p-4 gap-4 font-mono text-xs">
            {/* Simulation Block */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-indigo-400 font-bold font-sans">ENDPOINT SIMULATION</span>
                  <span className="text-[10px] text-slate-500 font-sans">STUDENT INDEX</span>
                </div>
                <div className="space-y-2 mt-3 text-slate-300 text-[11px]">
                  <div className="flex justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-500">Method:</span>
                    <span className="text-emerald-400 font-bold">GET</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-500">Path Name:</span>
                    <span className="text-cyan-300">/api/mock/co-6k/students/:id</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-500">Simulated Delay:</span>
                    <span className="text-indigo-400">0 ms (Instant)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-500">Validation Status:</span>
                    <span className="text-emerald-400">Active (Fully Synced)</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-lg mt-4 border border-indigo-500/10 text-left">
                <p className="text-[10px] text-slate-500 mb-1 font-sans">CURL ENROLLMENT QUERY</p>
                <code className="text-cyan-400 break-all text-[10px]">
                  curl -X GET &quot;https://co-6k.io/api/mock/co-6k/students/24511990111&quot;
                </code>
              </div>
            </div>

            {/* Generated Output JSON Block */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 font-bold font-sans font-sans">INTERPOLATED LIVE PROFILE DATA</span>
                <span className="text-[10px] text-indigo-400">200 OK</span>
              </div>
              <pre className="text-slate-300 text-[11px] overflow-x-auto p-3 bg-slate-950/80 rounded-lg h-36 border border-slate-800">
{`{
  "srNo": 1,
  "enrollNo": "24511990111",
  "name": "ADSUL SANSKAR NANDKUMAR",
  "gender": "Male",
  "dob": "5/31/2008",
  "receiptNo": "EN2415000007",
  "confirmedDate": "30/09/2024 10:50:20",
  "course": "Computer Engineering(CO)",
  "hobby": "Competitive Programming & Tech blogging"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* CORE FEATURES GRID */}
      <div className="max-w-6xl mx-auto px-6 mb-24 relative z-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-12 text-white">
          Why Engineers Use <span className="text-indigo-400">CO-6k</span> Sandbox
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 rounded-[20px] bg-slate-900/30 backdrop-blur-md border border-slate-800/80 hover:border-indigo-500/30 transition-all flex flex-col gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white">College Enrollment Database</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Fully loaded student profiles including actual names, enrollment identifiers, genders, confirmed dates, receipt IDs, and custom engineering hobbies.
            </p>
          </div>

          <div className="p-6 rounded-[20px] bg-slate-900/30 backdrop-blur-md border border-slate-800/80 hover:border-violet-500/30 transition-all flex flex-col gap-4">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/20">
              <Zap className="w-5 h-5 text-violet-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Dynamic Latency Simulator</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Simulate realistic API latencies to stress test college academic portals. Debug potential delays, network slow-downs, and real-time query executions easily.
            </p>
          </div>

          <div className="p-6 rounded-[20px] bg-slate-900/30 backdrop-blur-md border border-slate-800/80 hover:border-cyan-500/30 transition-all flex flex-col gap-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
              <Blocks className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className="text-lg font-bold text-white">CRUD Endpoint Control</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Perform complete RESTful tests (GET, POST, PUT, PATCH, DELETE) instantly. Watch dynamic mock headers and log bodies render on the live dashboard.
            </p>
          </div>
        </div>
      </div>

      {/* WEBHOOKS BANNER SNEAK PEEK */}
      <div className="max-w-6xl mx-auto px-6 mb-24 relative z-10">
        <div className="rounded-[20px] bg-gradient-to-br from-indigo-950/40 to-slate-900/80 border border-indigo-500/10 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 backdrop-blur-md">
          <div className="space-y-4 max-w-xl text-left">
            <span className="px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 text-xs font-bold font-mono border border-indigo-500/20">INTEGRATION</span>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Academic Registrar Synchronizer</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Launch webhook sync alerts dynamically. Dispatch live webhooks to academic databases and parse institute registration updates instantly in a visual event stream.
            </p>
          </div>

          <div className="bg-slate-950/80 rounded-xl max-w-xs w-full p-4 border border-slate-800 shadow-xl font-mono text-[10px]">
            <div className="flex items-center justify-between text-slate-500 border-b border-slate-800 pb-2 mb-2 font-sans">
              <span>Sync Webhook Stream</span>
              <span className="text-teal-400">● SYNC_ACTIVE</span>
            </div>
            <div className="text-slate-300 mb-1 text-left"><span className="text-indigo-400 font-bold">POST</span> /webhooks/academic-record</div>
            <div className="text-[9px] text-slate-500 text-left">Payload:</div>
            <pre className="text-amber-300 text-left overflow-x-auto bg-slate-900/60 p-2 rounded border border-slate-800 mt-1 h-20">
{`{
  "academicYear": "2024-2025",
  "classRepresentative": "BIRADAR ADITYA",
  "totalStudentsRegistered": 66,
  "syncEvent": "INSTITUTE_BATCH"
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 py-10 relative z-10 bg-slate-950/50 backdrop-blur-sm text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-indigo-400 tracking-wide font-sans text-sm">CO-6K</span>
            <span>&copy; {new Date().getFullYear()} CO-6k. Computer Engineering (CO) Department.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="flex items-center gap-1">Made with <Heart className="w-3 h-3 text-indigo-500 fill-indigo-500" /> for Computer Engineering (CO)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
