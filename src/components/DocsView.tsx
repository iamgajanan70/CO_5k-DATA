import React, { useState } from "react";
import { BookOpen, Copy, Check, Terminal, Code, Cpu, Blocks, Key, Info, ShieldCheck } from "lucide-react";

export default function DocsView() {
  const [activeTab, setActiveTab] = useState<"curl" | "js" | "node" | "py">("curl");
  const [copiedText, setCopiedText] = useState("");

  const handleCopyCode = (txt: string, tab: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedText(tab);
    setTimeout(() => setCopiedText(""), 1500);
  };

  const originUrl = typeof window !== "undefined" ? window.location.origin : "https://co-6k.io";

  const codeSnippets = {
    curl: `curl -X GET "${originUrl}/api/mock/co-6k/students/24511990111" \\
  -H "Authorization: Bearer sk_co_6k_secret"`,
    js: `// Retrieve a student profile from the enrollment gateway
fetch('${originUrl}/api/mock/co-6k/students/24511990111', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer sk_co_6k_secret',
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log(data));`,
    node: `const axios = require('axios');

async function testCO6kMock() {
  try {
    const response = await axios.post('${originUrl}/api/mock/co-6k/students', {
      name: 'NEW EXPERIMENT STUDENT',
      enrollNo: '24511990177',
      gender: 'Male',
      dob: '12/12/2008',
      receiptNo: 'EN2415000999',
      hobby: 'Machine Learning & Neural Nets Styling'
    }, {
      headers: { 'Authorization': 'Bearer sk_co_6k_secret' }
    });
    console.log('Registration success:', response.data);
  } catch (err) {
    console.error('Error registry query:', err.message);
  }
}
testCO6kMock();`,
    py: `import requests

url = "${originUrl}/api/mock/co-6k/students/24511990111"
headers = {
    "Authorization": "Bearer sk_co_6k_secret"
}

response = requests.get(url, headers=headers)
print("Student Data Response:", response.json())`
  };

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto font-sans text-xs">
      {/* Upper header */}
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          CO-6k Integration Console
        </h1>
        <p className="text-slate-400 text-xs mt-1">Enrollment API quickstart guidelines and runtime dynamic path schemas.</p>
      </div>

      {/* Grid of specifications guidelines card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
        
        {/* Specifications guidelines Left column */}
        <div className="md:col-span-1 space-y-4">
          <div className="p-4 bg-slate-900/40 rounded-[20px] border border-slate-800/80 space-y-4">
            <h3 className="font-bold text-white flex items-center gap-1.5 text-xs font-sans">
              <Cpu className="w-4 h-4 text-indigo-400" />
              Dynamic Student Parameters
            </h3>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Query specific profiles using standard path colons matching enrollment codes. Sample:
            </p>
            <div className="bg-slate-950 p-2.5 rounded border border-slate-850 font-mono text-[9px] text-cyan-300">
              /api/mock/co-6k/students/:id
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Passing <code className="text-slate-200">24511990111</code> as <code className="text-slate-200">:id</code> returns Sanskar Adsul's profile dataset instantly.
            </p>
          </div>

          <div className="p-4 bg-slate-900/40 rounded-[20px] border border-slate-800/80 space-y-4 text-left">
            <h3 className="font-bold text-white flex items-center gap-1.5 text-xs">
              <Blocks className="w-4 h-4 text-cyan-400" />
              Response Echo Interpolations
            </h3>
            <p className="text-slate-400 text-[11.5px] leading-relaxed">
              Inject dynamic body parameter variables into mock headers or JSON response structures:
            </p>
            <div className="space-y-1.5 text-[9px] font-mono">
              <div className="bg-slate-950 p-2 rounded border border-slate-850 text-amber-300">
                {"{{params.id}}"}
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-850 text-amber-300">
                {"{{body.name}}"}
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-850 text-amber-300">
                {"{{body.hobby}}"}
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-850 text-amber-300">
                {"{{timestamp}}"}
              </div>
            </div>
          </div>
        </div>

        {/* Integration code snippets tab Right Column */}
        <div className="md:col-span-2 p-5 rounded-[20px] bg-slate-900/40 backdrop-blur-md border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-805 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Code className="w-4 h-4 text-indigo-400" />
                Language Snippets
              </h3>
              <p className="text-slate-500 text-[10px] mt-0.5">Quick enrollment integrations inside your application client.</p>
            </div>

            {/* Snippet format tabs */}
            <div className="flex gap-1.5 font-sans">
              {(["curl", "js", "node", "py"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                    activeTab === tab
                      ? "bg-slate-950 text-indigo-400 border-indigo-500/50 shadow"
                      : "bg-transparent border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  {tab === "curl" ? "cURL" : tab === "js" ? "JS" : tab === "node" ? "Node.js" : "Python"}
                </button>
              ))}
            </div>
          </div>

          {/* Styled Editor container */}
          <div className="relative">
            <button
              onClick={() => handleCopyCode(codeSnippets[activeTab], activeTab)}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white cursor-pointer transition-all"
              title="Copy snippet"
            >
              {copiedText === activeTab ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <pre className="p-4 bg-slate-950 font-mono text-[10px] leading-relaxed text-slate-200 overflow-x-auto rounded-xl border border-slate-850 h-[240px] text-left select-all">
              {codeSnippets[activeTab]}
            </pre>
          </div>

          <div className="p-3.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-xl text-left flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-indigo-400" />
            <p className="text-[10px] leading-relaxed font-sans">
              <strong>Security Protocol:</strong> Request headers validate client requests when Authorization triggers are active. Inject <code className="text-cyan-300 font-mono">Authorization: Bearer sk_vdf_computer_co_secret</code> in mock requests to grant secure access queries.
            </p>
          </div>
        </div>
      </div>

      {/* NEW: JMETER PERFORMANCE & LOAD TESTING GUIDE CARD */}
      <div className="p-6 rounded-[20px] bg-slate-900/40 border border-slate-800/80 space-y-4">
        <div className="flex items-center gap-2 border-b border-indigo-500/10 pb-3">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-tight">
            Performance & JMeter Load Testing Sandbox
          </h2>
        </div>
        
        <div className="space-y-4 text-[11px] leading-relaxed text-slate-300 font-sans">
          <p>
            When conducting performance stress-tests or automated load loops query checks using tools like 
            <strong> Apache JMeter</strong> directly against our cloud development workspace sandboxes (<code className="text-cyan-300">https://ais-dev-...run.app</code>), your JMeter HTTP Requests may unexpectedly receive an intermediate 
            <span className="text-indigo-400 font-medium"> &quot;Cookie Check&quot; HTML verification screen</span>.
          </p>

          <p className="bg-slate-950 p-3 rounded-lg border border-slate-900 leading-normal text-[10px] text-slate-400 flex items-start gap-2">
            <span className="text-amber-400">💡</span>
            <span>
              <strong>Root Cause:</strong> The cloud developer slots are protected by secure, cross-site authorization layers to prevent malicious scanners or crawlers from abusing your sandbox container. Because JMeter is a headless automated program that does not execute front-end JavaScript or automatically store proxy tokens, it gets flagged, triggering the verification redirect.
            </span>
          </p>

          <h3 className="font-bold text-white text-xs pt-1">Recommended Solution: Local Offline-First Running (Blazing Fast & Ultra-Low Latency)</h3>
          <p>
            Because remote sandboxes are active rate-limited cloud environments, running high-concurrency loops over the internet will trigger network throttles. For best-in-practice professional testing, developers should bypass all active network layers entirely by running the platform locally on their machine:
          </p>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 space-y-3 font-mono text-[10px] text-left">
            <div>
              <p className="text-slate-500 mb-1 font-sans">STEP 1: Export the workspace codebase</p>
              <p className="text-slate-300 leading-normal font-sans">Click the Settings dropdown in the top right, and select <strong>&quot;Export ZIP&quot;</strong> or <strong>&quot;Export to GitHub&quot;</strong>.</p>
            </div>
            
            <div>
              <p className="text-slate-500 mb-1 font-sans">STEP 2: Boot your API Mock Forge locally</p>
              <code className="text-emerald-400 block bg-slate-900 px-3 py-1.5 rounded border border-slate-800 break-all select-all">
                npm install && npm run dev
              </code>
              <p className="text-slate-500 mt-1 text-[9px] font-sans">This compiles, links all dynamic layouts, and spins up the mock engine instantly at http://localhost:3000.</p>
            </div>

            <div>
              <p className="text-slate-500 mb-1 font-sans">STEP 3: Configure JMeter Thread Group</p>
              <p className="text-slate-300 leading-normal font-sans">Point your JMeter HTTP Request sampler directly to localhost:3000 with clean, zero-cloud lag:</p>
              <code className="text-cyan-300 block bg-slate-900 px-3 py-1.5 rounded border border-slate-800 break-all select-all">
                http://localhost:3000/api/mock/vdf-computer/students
              </code>
            </div>
          </div>

          <h3 className="font-bold text-white text-xs pt-2">Alternative Solution: Passing Proxy Auth Session Headers to JMeter</h3>
          <p>
            If you need to query the cloud hosting preview immediately inside your active test script, you can easily bypass the proxy page by copying your active, secure browser session cookie into JMeter:
          </p>

          <ol className="list-decimal pl-5 space-y-2 text-[10px] text-slate-400">
            <li>Open the Cloud Sandbox portal in your browser (where it loads successfully).</li>
            <li>Press <kbd className="px-1.5 py-0.5 bg-slate-800 text-white rounded font-mono text-[9px]">F12</kbd> or right-click {"\u2192"} inspect to open browser developer tools.</li>
            <li>Navigate to the <strong>Application</strong> tab (Safari: <strong>Storage</strong>; Firefox: <strong>Storage</strong>) and look at <strong>Cookies</strong>.</li>
            <li>Find and copy the cookie value of <code className="text-slate-200">__SECURE-aistudio-session</code> or the full request header.</li>
            <li>In JMeter, right-click your Thread Group {"\u2192"} <strong>Add</strong> {"\u2192"} <strong>Config Element</strong> {"\u2192"} <strong>HTTP Cookie Manager</strong>.</li>
            <li>Add a cookie element with name <code className="text-slate-200">__SECURE-aistudio-session</code> and assign it your copied value.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
