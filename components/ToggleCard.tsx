"use client";

import { LucideIcon, Check } from "lucide-react";

interface ToggleCardProps {
  id: string;
  name: string;
  icon: LucideIcon;
  isSelected: boolean;
  popular?: boolean;
  description?: string;
  ruleCount?: number;
  searchQuery?: string;
  onToggle: (id: string) => void;
}

function highlightMatch(text: string, query: string) {
  if (!query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-highlight">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function ToggleCard({
  id,
  name,
  icon: Icon,
  isSelected,
  popular,
  description,
  ruleCount,
  searchQuery = "",
  onToggle,
}: ToggleCardProps) {
  return (
    <button
      onClick={() => onToggle(id)}
      aria-pressed={isSelected}
      aria-label={`${isSelected ? "Remove" : "Add"} ${name}`}
      className={`
        relative flex items-center p-3 sm:p-3.5 rounded-xl border text-left transition-all duration-200 group active:scale-[0.97] w-full
        ${isSelected
          ? "border-indigo-500/60 bg-indigo-50/80 dark:bg-indigo-900/20 shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500/40"
          : "border-[var(--border)] bg-[var(--card)] hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
        }
      `}
    >
      {/* Icon */}
      <div className={`
        flex items-center justify-center w-9 h-9 rounded-lg mr-3 transition-all duration-200 shrink-0
        ${isSelected
          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-400 shadow-sm"
          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/20"
        }
      `}>
        <Icon className="w-4.5 h-4.5 transition-transform duration-200 group-hover:scale-110" style={{ width: "18px", height: "18px" }} />
      </div>

      {/* Text */}
      <div className="flex-1 flex flex-col justify-center min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3 className={`font-medium text-sm transition-colors truncate ${isSelected ? "text-indigo-900 dark:text-indigo-100" : "text-[var(--foreground)]"}`}>
            {highlightMatch(name, searchQuery)}
          </h3>
          {popular && !isSelected && (
            <span className="shrink-0 inline-flex items-center rounded px-1 py-0 text-[9px] font-semibold text-amber-700 bg-amber-50 ring-1 ring-amber-200/80 dark:bg-amber-900/20 dark:text-amber-400 dark:ring-amber-500/20">
              Popular
            </span>
          )}
        </div>
        {description && (
          <p className={`text-[11px] mt-0.5 truncate transition-colors ${isSelected ? "text-indigo-600/70 dark:text-indigo-400/70" : "text-slate-400 dark:text-slate-500"}`}>
            {description}
          </p>
        )}
      </div>

      {/* Rule count */}
      {ruleCount !== undefined && ruleCount > 0 && (
        <span className={`text-[10px] font-medium shrink-0 mx-2 transition-colors ${isSelected ? "text-indigo-500 dark:text-indigo-400" : "text-slate-400"}`}>
          {ruleCount}
        </span>
      )}

      {/* Checkmark */}
      <div className={`
        w-5 h-5 rounded-full border flex items-center justify-center transition-all duration-200 shrink-0
        ${isSelected
          ? "border-indigo-600 bg-indigo-600 shadow-sm shadow-indigo-500/30 scale-100"
          : "border-slate-300 dark:border-slate-600 group-hover:border-indigo-400 scale-100"
        }
      `}>
        {isSelected && (
          <Check className="w-3 h-3 text-white animate-scale-in" />
        )}
      </div>
    </button>
  );
}
