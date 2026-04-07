"use client";

import {
  useState,
  useEffect,
  useMemo,
  useDeferredValue,
  DragEvent,
  useRef,
  useCallback,
} from "react";
import {
  Search,
  Eye,
  FileCode,
  X,
  Sparkles,
  ChevronDown,
  Lightbulb,
  Package,
} from "lucide-react";
import { ToggleCard } from "@/components/ToggleCard";
import { PreviewPanel } from "@/components/PreviewPanel";
import { TEMPLATES, SMART_PRESETS, Category, Template } from "@/lib/templates";
import { generateGitignore } from "@/lib/generator";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import TextareaAutosize from "react-textarea-autosize";
import { ToptalTemplate } from "@/app/page";

interface ClientBuilderProps {
  initialSelectedIds: string[];
  toptalData?: Record<string, ToptalTemplate>;
}

const CATEGORIES: (Category | "All" | "Popular")[] = [
  "All",
  "Popular",
  "Languages",
  "Frameworks",
  "Tools",
  "System",
  "Community",
];

// Suggestion rules: if you have X, suggest Y
const SUGGESTIONS: Record<string, string[]> = {
  react: ["node", "env", "vscode"],
  next: ["node", "react", "env"],
  node: ["env", "docker", "os"],
  python: ["env", "jupyter", "os"],
  docker: ["env", "os"],
};

const POPULAR_SEARCHES = ["Node.js", "Python", "React", "Docker", "VS Code"];

export function ClientBuilder({ initialSelectedIds, toptalData = {} }: ClientBuilderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // IDs that come exclusively from the Toptal API (not in local TEMPLATES).
  // Used by the generator to optionally sanitize Toptal title comments.
  const toptalOnlyIds = useMemo(() => {
    const localIds = new Set(TEMPLATES.map((t) => t.id));
    const ids = new Set<string>();
    for (const key in toptalData) {
      const normalized = key.toLowerCase();
      if (!localIds.has(normalized)) ids.add(normalized);
    }
    return ids;
  }, [toptalData]);

  const combinedTemplates = useMemo(() => {
    // Start with a deep-copy of local templates so we never mutate the source.
    const combined: Template[] = TEMPLATES.map((t) => ({ ...t, rules: [...t.rules] }));
    const localIds = new Set(TEMPLATES.map((t) => t.id));

    for (const key in toptalData) {
      const normalized = key.toLowerCase();
      if (!localIds.has(normalized)) {
        // Only ADD templates that don't already exist locally.
        // NEVER overwrite a curated local template with API data.
        combined.push({
          id: normalized,
          name: toptalData[key].name,
          category: "Community",
          icon: FileCode,
          rules: toptalData[key].contents.split("\n"),
        });
      }
      // If the key exists locally, we intentionally do nothing —
      // local templates always take priority over API data.
    }
    return combined;
  }, [toptalData]);

  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    // Do NOT filter out IDs that aren't currently in combinedTemplates.
    // If the Toptal API failed or is slow, those IDs simply aren't resolved yet.
    // Removing them would silently destroy shareable URL state on network errors.
    // Unknown IDs are harmless — the generator skips them gracefully.
    return initialSelectedIds.filter((id) => id.trim().length > 0);
  });

  const [customRules, setCustomRules] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"templates" | "custom">("templates");
  const [activeCategory, setActiveCategory] = useState<Category | "All" | "Popular">("Popular");
  const isMounted = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [flashPresetId, setFlashPresetId] = useState<string | null>(null);
  const [dropDetected, setDropDetected] = useState<string[] | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    isMounted.current = true;
    const savedCustom = localStorage.getItem("ignorely-custom");
    if (savedCustom) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCustomRules(savedCustom);
    }
  }, []);

  // Keyboard shortcut: "/" focuses search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const deferredCustomRules = useDeferredValue(customRules);

  const isToptalTemplate = useCallback(
    (id: string) => toptalOnlyIds.has(id),
    [toptalOnlyIds]
  );

  const outputContent = useMemo(() => {
    return generateGitignore(combinedTemplates, selectedIds, deferredCustomRules, isToptalTemplate);
  }, [combinedTemplates, selectedIds, deferredCustomRules, isToptalTemplate]);

  useEffect(() => {
    if (!isMounted.current) return;
    localStorage.setItem("ignorely-custom", customRules);

    const params = new URLSearchParams(searchParams.toString());
    const newT = selectedIds.join(",");
    const currentT = params.get("t") || "";

    if (currentT === newT) return;

    if (newT) {
      params.set("t", newT);
    } else {
      params.delete("t");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [selectedIds, customRules, pathname, router, searchParams]);

  const handleToggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApplyPreset = useCallback((presetIds: string[], presetId?: string) => {
    const newSelections = new Set([...selectedIds, ...presetIds]);
    setSelectedIds(Array.from(newSelections));
    if (presetId) {
      setFlashPresetId(presetId);
      setTimeout(() => setFlashPresetId(null), 700);
    }
  }, [selectedIds]);

  const handleRemove = (id: string) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleReset = () => {
    setSelectedIds([]);
    setCustomRules("");
    setSearchQuery("");
    setDropDetected(null);
  };

  const scrollToPreview = () => {
    document.getElementById("preview-panel")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToControls = () => {
    document.getElementById("controls-panel")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.name === "package.json") {
        try {
          const text = await file.text();
          const pkg = JSON.parse(text);
          const deps: Record<string, string> = {
            ...(pkg.dependencies || {}),
            ...(pkg.devDependencies || {}),
          };

          // Dynamic mapping: package name → template IDs.
          // Each entry maps an npm dependency to one or more template IDs that
          // should be enabled. This scales automatically with the 500+ API templates
          // since template IDs are just lowercased keys from the Toptal API.
          const DEP_TO_TEMPLATE_IDS: Record<string, string[]> = {
            react: ["react"],
            next: ["next", "react"],
            nuxt: ["nuxt"],
            vue: ["vue"],
            "@vue/cli": ["vue"],
            svelte: ["svelte"],
            "@sveltejs/kit": ["svelte"],
            angular: ["angular"],
            "@angular/core": ["angular"],
            gatsby: ["gatsby"],
            remix: ["remix"],
            "astro": ["astro"],
            tailwindcss: ["react"], // Tailwind alone doesn't imply a specific template
            typescript: [],          // TypeScript has no dedicated template
            "@types/node": [],
            express: ["node"],
            fastify: ["node"],
            koa: ["node"],
            nestjs: ["node"],
            "@nestjs/core": ["node"],
            django: ["django"],
            flask: ["python"],
            fastapi: ["python"],
            laravel: ["laravel"],
            rails: ["rails"],
            electron: ["node"],
            vite: ["node"],
          };

          const newSelections = new Set(selectedIds);
          const detectedNames: string[] = [];

          // package.json always implies Node.js
          newSelections.add("node");
          detectedNames.push("Node.js");

          // Walk all dependencies and map to template IDs dynamically.
          for (const depName of Object.keys(deps)) {
            const mappedIds = DEP_TO_TEMPLATE_IDS[depName];
            if (mappedIds) {
              for (const templateId of mappedIds) {
                // Only add if the template actually exists in combinedTemplates.
                if (combinedTemplates.some((t) => t.id === templateId)) {
                  newSelections.add(templateId);
                }
              }
              // Find the human-readable name for the detected dep.
              const detectedTemplate = combinedTemplates.find((t) =>
                mappedIds.includes(t.id) && !detectedNames.includes(t.name)
              );
              if (detectedTemplate && detectedTemplate.id !== "node") {
                detectedNames.push(detectedTemplate.name);
              }
            }
          }

          // Always add env/OS templates — universally useful.
          newSelections.add("env");
          newSelections.add("os");

          setSelectedIds(Array.from(newSelections));
          setDropDetected(detectedNames);
          setTimeout(() => setDropDetected(null), 5000);
        } catch (error) {
          console.error("Failed to parse dropped package.json", error);
        }
      }
    }
  };

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: Math.min(combinedTemplates.length, 50), Popular: 0 };
    for (const t of combinedTemplates) {
      if (t.popular) counts["Popular"] = (counts["Popular"] || 0) + 1;
      counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }, [combinedTemplates]);

  const filteredTemplates = useMemo(() => {
    let matches = combinedTemplates;
    if (searchQuery.trim()) {
      matches = combinedTemplates.filter(
        (t) =>
          t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      return matches;
    }

    if (activeCategory === "All") {
      return matches.slice(0, 50);
    } else if (activeCategory === "Popular") {
      return matches.filter((t) => t.popular);
    } else {
      return matches.filter((t) => t.category === activeCategory);
    }
  }, [combinedTemplates, searchQuery, activeCategory]);

  // Smart suggestions
  const suggestions = useMemo(() => {
    if (selectedIds.length < 1) return [];
    const suggested = new Set<string>();
    for (const id of selectedIds) {
      const sugg = SUGGESTIONS[id] || [];
      for (const s of sugg) {
        if (!selectedIds.includes(s)) suggested.add(s);
      }
    }
    return Array.from(suggested)
      .slice(0, 4)
      .map((id) => combinedTemplates.find((t) => t.id === id))
      .filter(Boolean) as Template[];
  }, [selectedIds, combinedTemplates]);

  const customLineCount = customRules.trim() ? customRules.trim().split("\n").filter((l) => l.trim()).length : 0;

  // Total rule count for selected
  const totalRuleCount = useMemo(() => {
    return selectedIds.reduce((sum, id) => {
      const t = combinedTemplates.find((tmpl) => tmpl.id === id);
      return sum + (t?.rules.filter((r) => r.trim() && !r.startsWith("#")).length || 0);
    }, 0);
  }, [selectedIds, combinedTemplates]);

  return (
    <>
      <div
        className={`flex flex-col lg:flex-row gap-6 lg:gap-8 flex-1 pb-24 lg:pb-0 relative transition-all duration-300 ${
          isDragging ? "ring-2 ring-indigo-500/50 rounded-3xl" : ""
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drop Overlay */}
        {isDragging && (
          <div className="absolute inset-0 z-50 flex items-center justify-center rounded-3xl pointer-events-none">
            <div className="absolute inset-0 bg-indigo-950/60 dark:bg-indigo-950/80 backdrop-blur-sm rounded-3xl" />
            <div className="relative flex flex-col items-center gap-4 animate-scale-in">
              <div className="w-24 h-24 rounded-3xl border-4 border-dashed border-indigo-400 animate-drop-pulse flex items-center justify-center bg-white/10">
                <Package className="w-10 h-10 text-indigo-300" />
              </div>
              <div className="text-center">
                <p className="text-white font-bold text-xl">Drop package.json</p>
                <p className="text-indigo-200 text-sm mt-1">We&apos;ll auto-detect your stack</p>
              </div>
            </div>
          </div>
        )}

        {/* Drop detected toast */}
        {dropDetected && dropDetected.length > 0 && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 animate-slide-up">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl shadow-xl shadow-emerald-500/30">
              <Package className="w-4 h-4" />
              Detected: {dropDetected.join(", ")}
              <button onClick={() => setDropDetected(null)} className="ml-2 opacity-70 hover:opacity-100">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ── Left Column: Controls (1/3) ── */}
        <div id="controls-panel" className="w-full lg:w-1/3 flex flex-col gap-4 order-1">

          {/* ── Smart Presets ── */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Smart Presets
              </h2>
              <span className="text-[10px] text-slate-400 font-normal normal-case tracking-normal ml-1">— one click to coverage</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {SMART_PRESETS.map((preset) => {
                const Icon = preset.icon;
                const isFlashing = flashPresetId === preset.id;
                const alreadyApplied = preset.templateIds.every((id) => selectedIds.includes(id));
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleApplyPreset(preset.templateIds, preset.id)}
                    className={`
                      relative flex items-center gap-3 px-4 py-3 rounded-xl border text-left group transition-all duration-200 overflow-hidden
                      ${alreadyApplied
                        ? "border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/20"
                        : "border-[var(--border)] bg-[var(--card)] hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md hover:shadow-indigo-500/10"
                      }
                      ${isFlashing ? "animate-preset-flash" : ""}
                    `}
                  >
                    {/* Gradient blob */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${preset.color} opacity-0 group-hover:opacity-[0.06] transition-opacity duration-300`} />

                    <div className={`relative w-9 h-9 rounded-lg bg-gradient-to-br ${preset.color} flex items-center justify-center shadow-sm shrink-0`}>
                      <Icon className="w-4.5 h-4.5 text-white transition-transform duration-200 group-hover:scale-110" style={{ width: "18px", height: "18px" }} />
                    </div>

                    <div className="relative flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{preset.name}</span>
                        {alreadyApplied && (
                          <span className="shrink-0 text-[9px] font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded">Applied</span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate block">{preset.description}</span>
                    </div>

                    <div className="relative flex flex-col items-end shrink-0 gap-0.5">
                      <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">{preset.templateIds.length} templates</span>
                      <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">Apply →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Search ── */}
          <div className="flex flex-col gap-1.5">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search 500+ templates…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                className="w-full pl-9 pr-10 py-2.5 bg-[var(--card)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-400 transition-all placeholder:text-slate-400 shadow-sm"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded font-mono hidden sm:block select-none">/</kbd>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Popular search suggestions */}
            {searchFocused && !searchQuery && (
              <div className="flex flex-wrap gap-1.5 animate-slide-up">
                <span className="text-[10px] text-slate-400 self-center">Popular:</span>
                {POPULAR_SEARCHES.map((s) => (
                  <button
                    key={s}
                    onMouseDown={() => setSearchQuery(s)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors border border-[var(--border)]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Search result count */}
            {searchQuery && (
              <p className="text-[11px] text-slate-400 pl-1 animate-fade-in">
                {filteredTemplates.length} result{filteredTemplates.length !== 1 ? "s" : ""} for &quot;{searchQuery}&quot;
              </p>
            )}
          </div>

          {/* Drop zone hint */}
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 select-none bg-slate-50/50 dark:bg-slate-900/20 md:hidden">
            <Package className="w-3.5 h-3.5 shrink-0" />
            <span>
              Or <span className="font-semibold text-slate-500 dark:text-slate-400">drag & drop</span> a <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 rounded">package.json</code> to auto-detect your stack
            </span>
          </div>

          {/* ── Selected Summary ── */}
          {selectedIds.length > 0 && (
            <div className="flex flex-col gap-2 p-3 bg-slate-50 dark:bg-slate-900/40 border border-[var(--border)] rounded-xl animate-slide-up">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {selectedIds.length} selected
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full border border-[var(--border)]">
                    ~{totalRuleCount} rules
                  </span>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition-all"
                >
                  <X className="w-3 h-3" />
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedIds.map((id) => {
                  const template = combinedTemplates.find((t) => t.id === id);
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-sm transition-all hover:border-red-300 dark:hover:border-red-700 group animate-chip-in"
                    >
                      {template?.name || id}
                      <button
                        onClick={() => handleRemove(id)}
                        aria-label={`Remove ${template?.name || id}`}
                        className="text-slate-400 hover:text-red-500 rounded-sm transition-colors group-hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Smart Suggestions ── */}
          {suggestions.length > 0 && !searchQuery && (
            <div className="flex flex-col gap-1.5 animate-fade-in">
              <div className="flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  You might also want
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleToggle(t.id)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-all"
                  >
                    + {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Tabs: Templates / Custom ── */}
          <div className="flex border-b border-[var(--border)]">
            <button
              onClick={() => setActiveTab("templates")}
              className={`flex-1 pb-2 text-sm font-semibold transition-all border-b-2 ${
                activeTab === "templates"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              Templates
            </button>
            <button
              onClick={() => setActiveTab("custom")}
              className={`flex-1 pb-2 text-sm font-semibold transition-all border-b-2 flex items-center justify-center gap-2 ${
                activeTab === "custom"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              Custom Rules
              {customLineCount > 0 && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50">
                  {customLineCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-4 pb-4 min-h-[400px]">
            {activeTab === "templates" ? (
              <>
                {/* Category Filters */}
                {!searchQuery.trim() && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`flex-none snap-start flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                          activeCategory === cat
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25 scale-105"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 hover:text-slate-800"
                        }`}
                      >
                        {cat}
                        {categoryCounts[cat] !== undefined && (
                          <span className={`text-[9px] font-bold rounded-full px-1 ${activeCategory === cat ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400"}`}>
                            {categoryCounts[cat]}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {filteredTemplates.map((template) => (
                    <ToggleCard
                      key={template.id}
                      id={template.id}
                      name={template.name}
                      icon={template.icon || FileCode}
                      popular={template.popular}
                      description={template.description}
                      ruleCount={template.rules.filter((r) => r.trim() && !r.startsWith("#")).length}
                      searchQuery={searchQuery}
                      isSelected={selectedIds.includes(template.id)}
                      onToggle={handleToggle}
                    />
                  ))}
                </div>

                {filteredTemplates.length === 0 && (
                  <div className="text-center py-10 text-slate-500 text-sm flex flex-col items-center bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-[var(--border)]">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3">
                      <Search className="w-5 h-5 text-slate-400" />
                    </div>
                    <p className="font-semibold text-slate-600 dark:text-slate-300 mb-1">No results found</p>
                    <p className="text-xs text-slate-400">Try searching for &quot;{searchQuery}&quot; with different spelling</p>
                  </div>
                )}

                {!searchQuery.trim() && activeCategory === "All" && combinedTemplates.length > 50 && (
                  <div className="text-center text-xs text-slate-400 py-3 italic flex items-center justify-center gap-1.5">
                    <ChevronDown className="w-3 h-3" />
                    Showing 50 of {combinedTemplates.length}. Search or use filters to find more.
                  </div>
                )}
              </>
            ) : (
              /* Custom Rules */
              <div className="flex flex-col gap-3 py-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Your Custom Rules</span>
                    {customLineCount > 0 && (
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-900/20 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-800/50">
                        {customLineCount} {customLineCount === 1 ? "rule" : "rules"}
                      </span>
                    )}
                  </div>
                  {customRules.trim() && (
                    <button
                      onClick={() => setCustomRules("")}
                      className="text-[11px] font-semibold text-red-500 hover:text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition-all flex items-center gap-1"
                    >
                      <X className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                </div>
                <TextareaAutosize
                  minRows={8}
                  value={customRules}
                  onChange={(e) => setCustomRules(e.target.value)}
                  placeholder={`e.g.:\n*.log\n.env.secret\ntemp/\n*.mp4`}
                  className="w-full p-4 bg-[var(--card)] border border-[var(--border)] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-400 transition-all font-mono placeholder:text-slate-400/70 shadow-sm resize-none"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 px-1">
                  One rule per line. These are appended last with highest priority.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Right Column: Preview (2/3) ── */}
        <div
          id="preview-panel"
          className="w-full lg:w-2/3 lg:sticky lg:top-24 h-auto lg:h-[calc(100vh-8rem)] order-2 flex flex-col mb-8 lg:mb-0 min-h-[500px]"
        >
          <PreviewPanel
            content={outputContent}
            selectedIds={selectedIds}
            onApplyPreset={(ids) => handleApplyPreset(ids, "next-fullstack")}
          />

          {/* Mobile back button */}
          <div className="mt-4 flex justify-center lg:hidden">
            <button
              onClick={scrollToControls}
              className="text-sm font-medium px-4 py-2 bg-white dark:bg-slate-800 border border-[var(--border)] rounded-full text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              ↑ Back to settings
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky FAB */}
      {outputContent && (
        <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <button
            onClick={scrollToPreview}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-3 rounded-full shadow-xl shadow-indigo-600/30 font-semibold text-sm hover:scale-105 active:scale-95 transition-all"
          >
            <Eye className="w-4 h-4" />
            View .gitignore
            <span className="ml-1 text-xs bg-white/20 px-1.5 py-0.5 rounded-full font-bold">{selectedIds.length}</span>
          </button>
        </div>
      )}
    </>
  );
}
