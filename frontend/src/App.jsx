import { useState } from "react";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");

  const handleFile = (file) => {
    if (file && (file.name.endsWith(".log") || file.name.endsWith(".txt"))) {
      setSelectedFile(file);
    } else {
      alert("Please select a .log or .txt file.");
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError("");
    setAnalysis(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/analyze`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Analysis failed");
      }

      setAnalysis(data);
    } catch (err) {
      setError(err.message || "Unable to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d18] text-slate-200 flex">

      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 p-6 hidden md:flex flex-col">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-xl">
            ◈
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">LogLens AI</h1>
            <p className="text-xs text-slate-500">Intelligent Log Analysis</p>
          </div>
        </div>

        <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          <button className="w-full text-left px-4 py-3 rounded-lg bg-blue-600/15 text-blue-400">
            ◫ &nbsp; Dashboard
          </button>
          <button className="w-full text-left px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800">
            ◉ &nbsp; Incident Analysis
          </button>
          <button className="w-full text-left px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800">
            ▤ &nbsp; Reports
          </button>
        </nav>

        <div className="mt-auto border border-slate-800 rounded-xl p-4">
          <p className="text-sm font-semibold text-white">LogLens AI</p>
          <p className="text-xs text-slate-500 mt-1">Version 1.0.0</p>
          <div className="flex items-center gap-2 mt-4 text-xs text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            System ready
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">

        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <p className="text-sm text-slate-500">Workspace / Dashboard</p>
            <h2 className="text-3xl font-bold text-white mt-2">
              Dashboard
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Monitor, analyze and understand your application logs.
            </p>
          </div>

          {/* <div className="hidden sm:flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-sm text-slate-300">Backend connected</span>
          </div> */}
        </header>

        {/* Welcome section */}
        <section className="mb-8">
          <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-600/15 to-violet-600/10 p-7">
            <p className="text-blue-400 text-sm font-semibold mb-2">
              AI-POWERED OBSERVABILITY
            </p>
            <h3 className="text-2xl md:text-3xl font-bold text-white">
              Understand your logs.
              <span className="text-blue-400"> Resolve incidents faster.</span>
            </h3>
            <p className="text-slate-400 mt-3 max-w-2xl">
              Upload your application logs and let AI identify incidents,
              investigate probable root causes, and recommend solutions.
            </p>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Log Files", value: "—", icon: "▤" },
            { label: "Incidents Detected", value: "—", icon: "◈" },
            { label: "Critical Incidents", value: "—", icon: "⚠" },
          ].map((item) => (
            <div key={item.label} className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">{item.label}</p>
                <span className="text-blue-400 text-xl">{item.icon}</span>
              </div>
              <h3 className="text-3xl font-bold text-white mt-4">
                {item.value}
              </h3>
            </div>
          ))}
        </section>

        {/* Upload section */}
        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-6 md:p-8">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white">Analyze Log Files</h3>
            <p className="text-sm text-slate-400 mt-1">
              Upload a .log or .txt file to start an AI-powered analysis.
            </p>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files[0]);
            }}
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-10 cursor-pointer transition ${
              isDragging
                ? "border-blue-400 bg-blue-500/10"
                : "border-slate-700 hover:border-blue-500 hover:bg-slate-800/50"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center text-3xl mb-4">
              ↑
            </div>

            <p className="text-white font-semibold">
              Drop your log file here
            </p>
            <p className="text-sm text-slate-500 mt-2">
              or click to browse from your computer
            </p>
            <p className="text-xs text-slate-600 mt-4">
              Supported formats: .LOG, .TXT
            </p>

            <input
              type="file"
              accept=".log,.txt"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </label>

          {selectedFile && (
            <div className="mt-5 flex items-center justify-between bg-slate-800/70 rounded-xl p-4">
              <div>
                <p className="text-sm font-semibold text-white">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
              <button
                onClick={() => setSelectedFile(null)}
                className="text-red-400 text-sm hover:text-red-300"
              >
                Remove
              </button>
            </div>
          )}

          <div className="flex justify-end mt-6">
            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || loading}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold transition"
            >
              {loading ? "Analyzing..." : "Analyze Logs →"}
            </button>
          </div>
        </section>

        {/* Error Message */}
        {error && (
          <div className="mt-8 p-5 rounded-xl border border-red-500/30 bg-red-500/10">
            <h3 className="text-red-400 font-semibold">Analysis Failed</h3>
            <p className="text-sm text-red-300 mt-2">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-8 p-8 text-center border border-blue-500/20 rounded-xl">
            <div className="text-blue-400 text-lg animate-pulse">
              Analyzing your logs...
            </div>
            <p className="text-sm text-slate-500 mt-2">
              Detecting incidents and generating AI insights.
              This may take a little while.
            </p>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <section className="mt-8 space-y-6">

            <div>
              <h2 className="text-2xl font-bold text-white">
                Analysis Results
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                File: {analysis.filename}
              </p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Parsed Logs", value: analysis.total_logs },
                { label: "Detections", value: analysis.total_detections },
                { label: "Incidents", value: analysis.total_incidents },
              ].map((item) => (
                <div key={item.label} className="bg-[#111827] border border-slate-800 rounded-xl p-5">
                  <p className="text-sm text-slate-400">{item.label}</p>
                  <p className="text-3xl font-bold text-white mt-3">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Individual Incidents */}
            {analysis.incidents.map((incident) => (
              <div
                key={incident.incident_id}
                className="bg-[#111827] border border-slate-800 rounded-xl p-6"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {incident.incident_id}
                    </p>
                    <h3 className="text-lg font-bold text-white mt-1">
                      {incident.incident_type.replaceAll("_", " ")}
                    </h3>
                  </div>

                  <span className={`h-fit px-3 py-1 rounded-full text-xs font-bold ${
                    incident.severity === "CRITICAL"
                      ? "bg-red-500/15 text-red-400"
                      : incident.severity === "HIGH"
                      ? "bg-orange-500/15 text-orange-400"
                      : "bg-yellow-500/15 text-yellow-400"
                  }`}>
                    {incident.severity}
                  </span>
                </div>

                <p className="text-slate-300 mt-5">
                  {incident.summary}
                </p>

                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-blue-400">
                    Root Cause
                  </h4>
                  <p className="text-sm text-slate-400 mt-2">
                    {incident.root_cause}
                  </p>
                </div>

                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-blue-400">
                    Impact
                  </h4>
                  <p className="text-sm text-slate-400 mt-2">
                    {incident.impact}
                  </p>
                </div>

                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-blue-400">
                    Recommendations
                  </h4>
                  <ul className="list-disc list-inside space-y-2 mt-2 text-sm text-slate-400">
                    {incident.recommendations.map((recommendation, index) => (
                      <li key={index}>{recommendation}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-blue-400">
                    Evidence Lines
                  </h4>
                  <p className="text-sm text-slate-400 mt-2 break-words">
                    {incident.evidence_line_numbers.join(", ")}
                  </p>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Initial Empty State */}
        {!analysis && !loading && !error && (
          <section className="mt-8 border border-slate-800 rounded-2xl p-8 text-center">
            <div className="text-3xl mb-3">◈</div>
            <h3 className="text-white font-semibold">No analysis yet</h3>
            <p className="text-sm text-slate-500 mt-2">
              Your incident analysis results will appear here after processing.
            </p>
          </section>
        )}


        <footer className="text-center text-xs text-slate-600 mt-10">
          LogLens AI © 2026 · Intelligent Log Analysis Platform
        </footer>

      </main>
    </div>
  );
}

export default App;
