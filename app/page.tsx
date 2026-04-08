"use client";

import { useState, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Tab = "crawler" | "preview";

export default function Home() {
  const [tab, setTab] = useState<Tab>("crawler");

  // Crawler state
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ markdown: string; title: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Preview state
  const [mdInput, setMdInput] = useState("");

  const fetchPage = useCallback(async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/crawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); return; }
      setResult(data);
    } catch {
      setError("Network error — please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [url]);

  const copyMarkdown = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openInPreview = () => {
    if (!result) return;
    setMdInput(result.markdown);
    setTab("preview");
  };

  return (
    <div className="flex flex-col h-screen">

      {/* ── Header ── */}
      <header className="h-13 flex items-center px-5 bg-white border-b border-gray-200 shrink-0 gap-7">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold tracking-tight">
            M↓
          </div>
          <span className="font-bold text-[15px] tracking-tight text-gray-900">Crawlmark</span>
        </div>

        <nav className="flex gap-1">
          {(["crawler", "preview"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                tab === t
                  ? "bg-indigo-50 text-indigo-600 font-semibold"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
              }`}
            >
              {t === "crawler" ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z"/>
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
                </svg>
              )}
              {t === "crawler" ? "Crawler" : "Preview"}
            </button>
          ))}
        </nav>
      </header>

      {/* ── Crawler Tab ── */}
      {tab === "crawler" && (
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto px-6 py-14 flex flex-col gap-6">

            {/* Hero */}
            <div className="text-center">
              <h1 className="text-[28px] font-bold tracking-tight text-gray-900 leading-snug">
                Turn any webpage into Markdown
              </h1>
              <p className="mt-2 text-[15px] text-gray-500">
                Paste a URL below — we&apos;ll fetch the page and convert it for you.
              </p>
            </div>

            {/* URL Input */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex flex-col gap-3">
              <div className="flex gap-2.5">
                <div className={`flex-1 flex items-center gap-2.5 bg-gray-50 border rounded-xl px-3.5 transition-all ${
                  error ? "border-red-300" : "border-gray-200 focus-within:border-indigo-400 focus-within:ring-3 focus-within:ring-indigo-100 focus-within:bg-white"
                }`}>
                  <svg className="text-gray-400 shrink-0" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                  </svg>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => { setUrl(e.target.value); setError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && fetchPage()}
                    placeholder="https://example.com/article"
                    className="flex-1 bg-transparent outline-none py-2.5 text-sm text-gray-900 placeholder:text-gray-400"
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
                <button
                  onClick={fetchPage}
                  disabled={loading || !url.trim()}
                  className="flex items-center justify-center gap-2 px-5 h-[42px] bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-all cursor-pointer min-w-[88px]"
                >
                  {loading ? (
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                  ) : "Fetch"}
                </button>
              </div>

              {error && (
                <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5">
                  <svg className="shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {error}
                </div>
              )}
            </div>

            {/* Result */}
            {result && (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200 gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                    <span className="text-sm text-gray-600 font-medium truncate">{result.title}</span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={copyMarkdown}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                      {copied ? "Copied!" : "Copy"}
                    </button>
                    <button
                      onClick={openInPreview}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                      Open in Preview
                    </button>
                  </div>
                </div>
                <textarea
                  readOnly
                  value={result.markdown}
                  className="w-full h-80 resize-none p-4 font-mono text-[12.5px] leading-relaxed text-gray-700 bg-white outline-none"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Preview Tab ── */}
      {tab === "preview" && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-5 h-11 bg-white border-b border-gray-200 shrink-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
              </svg>
              Markdown
            </span>
            <button
              onClick={() => setMdInput("")}
              className="text-xs font-medium text-gray-400 hover:text-gray-700 border border-gray-200 hover:border-gray-300 px-3 py-1 rounded-lg transition-colors cursor-pointer"
            >
              Clear
            </button>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              Preview
            </span>
          </div>

          {/* Panes */}
          <div className="flex flex-1 overflow-hidden">
            <textarea
              value={mdInput}
              onChange={(e) => setMdInput(e.target.value)}
              placeholder="Type or paste Markdown here…"
              spellCheck={false}
              className="flex-1 resize-none p-6 font-mono text-[13px] leading-7 text-gray-800 bg-gray-50 border-r border-gray-200 outline-none placeholder:text-gray-300 overflow-y-auto"
            />
            <div className="flex-1 overflow-y-auto bg-white">
              <div className="p-8 markdown-body">
                {mdInput.trim() ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {mdInput}
                  </ReactMarkdown>
                ) : (
                  <p className="text-gray-300 italic text-sm">Preview will appear here…</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
