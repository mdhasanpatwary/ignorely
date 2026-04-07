"use client";

import { useState, useEffect, useCallback } from "react";
import { Copy, Check, Download, Terminal, Link as LinkIcon, FileCode, Sparkles, Package, Search, ChevronRight } from "lucide-react";

interface PreviewPanelProps {
  content: string;
  selectedIds: string[];
  onApplyPreset?: (ids: string[]) => void;
}

interface Toast {
  id: number;
  message: string;
  exiting?: boolean;
}

let toastCounter = 0;

export function PreviewPanel({ content, selectedIds, onApplyPreset }: PreviewPanelProps) {
  const [copied, setCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [apiCopied, setApiCopied] = useState(false);
  const [host, setHost] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    setHost(window.location.origin);
  }, []);

  const showToast = useCallback((message: string) => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => t.id === id ? { ...t, exiting: true } : t));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 300);
    }, 2500);
  }, []);

  const handleCopy = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    showToast("✓ Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };


  const handleApiCopy = async () => {
    if (selectedIds.length === 0) return;
    const curlCmd = `curl -sL "${host}/api/generate?t=${selectedIds.join(",")}" > .gitignore`;
    await navigator.clipboard.writeText(curlCmd);
    setApiCopied(true);
    showToast("✓ API command copied!");
    setTimeout(() => setApiCopied(false), 2000);
  };

  const handleShare = async () => {
    const url = new URL(window.location.href);
    if (selectedIds.length > 0) {
      url.searchParams.set("t", selectedIds.join(","));
    }
    await navigator.clipboard.writeText(url.toString());
    setShareCopied(true);
    showToast("✓ Shareable URL copied!");
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = ".gitignore";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("⬇ .gitignore downloaded!");
  };

  const lineCount = content ? content.split("\n").length - 1 : 0;
  const fileSize = content ? new Blob([content]).size : 0;
  const metricsGenerated = content ? content.split("\n").filter((l) => l.trim() && !l.startsWith("#")).length : 0;

  return (
    <div className="flex flex-col h-full bg-[var(--card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden flex-1 max-h-[calc(100vh-8rem)] relative">
      {/* Toast portal */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none" style={{ minWidth: "220px" }}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium rounded-xl shadow-xl text-center whitespace-nowrap ${toast.exiting ? "animate-toast-out" : "animate-toast-in"}`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-[var(--border)] bg-slate-50 dark:bg-slate-900/50" style={{ borderTop: "2px solid transparent", backgroundImage: "linear-gradient(var(--card), var(--card)), linear-gradient(to right, #6366f1, #a78bfa)", backgroundOrigin: "border-box", backgroundClip: "padding-box, border-box" }}>
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5 hidden sm:flex">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono">.gitignore</span>
            {metricsGenerated > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-semibold dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50 animate-scale-in">
                <Sparkles className="w-2.5 h-2.5" />
                {metricsGenerated} rules
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {selectedIds.length > 0 && (
            <div className="tooltip-wrap">
              <button
                onClick={handleShare}
                aria-label="Copy shareable URL"
                className={`p-1.5 sm:px-2.5 sm:py-1.5 flex items-center justify-center gap-1.5 text-xs font-medium border rounded-lg transition-all duration-200 ${shareCopied
                    ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800 scale-105"
                    : "text-slate-600 bg-white border-slate-200 hover:bg-slate-50 hover:text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                  }`}
              >
                {shareCopied ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4" />}
              </button>
              <span className="tooltip-text">Copy shareable URL</span>
            </div>
          )}


          <div className="tooltip-wrap">
            <button
              onClick={handleCopy}
              disabled={!content}
              aria-label="Copy file contents"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ${copied
                  ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800 scale-105"
                  : "text-slate-600 bg-white border-slate-200 hover:bg-slate-50 hover:text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                }`}
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? "Copied!" : "Copy"}</span>
            </button>
            <span className="tooltip-text">Copy to clipboard (⌘C)</span>
          </div>

          <div className="tooltip-wrap">
            <button
              onClick={handleDownload}
              disabled={!content}
              aria-label="Download .gitignore file"
              className="flex items-center justify-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 border border-transparent rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-500/30 hover:shadow-md hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Download</span>
            </button>
            <span className="tooltip-text">Download .gitignore</span>
          </div>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="relative flex-1 overflow-auto bg-white dark:bg-[#0d1117]">
        {content ? (
          <pre className="p-4 sm:p-5 text-[13px] sm:text-sm font-mono text-slate-800 dark:text-slate-300 leading-relaxed animate-fade-in">
            <code>{content}</code>
          </pre>
        ) : (
          /* ── Rich Onboarding Empty State ── */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 animate-fade-in">
            {/* Glowing icon */}
            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl scale-150" />
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-center shadow-lg">
                <FileCode className="w-9 h-9 text-indigo-500 dark:text-indigo-400" />
              </div>
            </div>

            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1 text-center">
              Your .gitignore starts here
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-7 text-center max-w-xs">
              Pick a preset, search for your stack, or drop a <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">package.json</code> to get started instantly.
            </p>

            {/* Step cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-md mb-7">
              {[
                { icon: Sparkles, label: "Pick a Smart Preset", sub: "One click, full coverage", color: "text-indigo-500" },
                { icon: Search, label: "Search Templates", sub: "500+ frameworks & tools", color: "text-violet-500" },
                { icon: Package, label: "Drop package.json", sub: "Auto-detect your stack", color: "text-emerald-500" },
              ].map(({ icon: Ico, label, sub, color }, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-[var(--border)] text-center"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-white dark:bg-slate-800 border border-[var(--border)] shadow-sm`}>
                    <Ico className={`w-4 h-4 ${color}`} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{label}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Primary CTA */}
            {onApplyPreset && (
              <button
                onClick={() => onApplyPreset(["next", "node", "react", "env", "os"])}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Start with Next.js Fullstack
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* API Notice */}
      {selectedIds.length > 0 && (
        <div className="group/api border-t border-[var(--border)] bg-indigo-50/50 dark:bg-indigo-900/10 px-4 py-2.5 flex items-center gap-3 transition-colors hover:bg-indigo-50 dark:hover:bg-indigo-900/20">
          <Terminal className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <code
              className="text-[10px] sm:text-xs text-indigo-800 dark:text-indigo-300 font-mono truncate block"
              title={`curl -sL "${host}/api/generate?t=${selectedIds.join(",")}" > .gitignore`}
            >
              curl -sL &quot;{host}/api/generate?t={selectedIds.join(",")}&quot; &gt; .gitignore
            </code>
          </div>
          <button
            onClick={handleApiCopy}
            className={`shrink-0 flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all duration-200 ${apiCopied
                ? "bg-green-600 text-white"
                : "bg-indigo-600 text-white hover:bg-indigo-700 opacity-0 group-hover/api:opacity-100 focus:opacity-100"
              }`}
          >
            {apiCopied ? (
              <>
                <Check className="w-3 h-3" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>
        </div>
      )}

      {/* Footer / Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--border)] bg-slate-50 dark:bg-slate-900/50 text-[10px] xs:text-xs text-slate-500 font-mono">
        <div>{content ? `${metricsGenerated} rules · ${lineCount} lines` : "No output yet"}</div>
        <div className="hidden xs:block">UTF-8</div>
        <div>{content ? `${(fileSize / 1024).toFixed(2)} KB` : "—"}</div>
      </div>
    </div>
  );
}
