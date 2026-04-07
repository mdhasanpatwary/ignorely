import { Template } from "./templates";

// ─── Category priority for stable, human-readable output ordering ─────────────
// Lower number = appears first in the generated file.
const CATEGORY_PRIORITY: Record<string, number> = {
  System: 0,
  Languages: 1,
  Frameworks: 2,
  Tools: 3,
  Community: 4,
};

function getCategoryPriority(category: string): number {
  return CATEGORY_PRIORITY[category] ?? 99;
}

// ─── Toptal content sanitization ─────────────────────────────────────────────
// Toptal API responses embed a title comment at the top (e.g. "# Node.js").
// Stripping those prevents double-headers in the final output.
function sanitizeToptalRules(rules: string[], templateName: string): string[] {
  const nameNormalized = templateName.trim().toLowerCase();
  return rules.filter((line) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith("#")) return true;
    // Remove any comment whose body matches the template name exactly
    const commentBody = trimmed.replace(/^#+\s*/, "").toLowerCase();
    return commentBody !== nameNormalized;
  });
}

// ─── Core generator ───────────────────────────────────────────────────────────
export function generateGitignore(
  templates: Template[],
  selectedIds: string[],
  customRules: string = "",
  isToptalTemplate?: (id: string) => boolean
): string {
  if (selectedIds.length === 0 && !customRules.trim()) return "";

  const output: string[] = [];

  // Deduplicate standard rules across templates (first occurrence wins).
  // Negation rules are NEVER deduplicated — Git needs exact ordering.
  // Custom rules are NEVER deduplicated — user intent must be preserved.
  const seenStandardRules = new Set<string>();

  // Sort selected templates by category priority, then name — deterministic output.
  const selectedTemplates = templates
    .filter((t) => selectedIds.includes(t.id))
    .sort((a, b) => {
      const pa = getCategoryPriority(a.category);
      const pb = getCategoryPriority(b.category);
      if (pa !== pb) return pa - pb;
      return a.name.localeCompare(b.name);
    });

  for (const template of selectedTemplates) {
    // Optionally sanitize Toptal content (strip title comments).
    const rawRules =
      isToptalTemplate && isToptalTemplate(template.id)
        ? sanitizeToptalRules(template.rules, template.name)
        : template.rules;

    // Process rules. PRESERVE original order — including negation rules.
    // Only deduplicate standard (non-negation, non-empty, non-comment) rules.
    const templateOutput: string[] = [];

    for (const rule of rawRules) {
      const trimmed = rule.trim();

      // Empty lines and comments: always pass through (used for readability).
      if (trimmed === "" || trimmed.startsWith("#")) {
        templateOutput.push(rule);
        continue;
      }

      // Negation rules: NEVER deduplicate — order relative to ignores matters.
      if (trimmed.startsWith("!")) {
        templateOutput.push(rule);
        continue;
      }

      // Standard ignore rule: deduplicate across templates.
      if (seenStandardRules.has(trimmed)) {
        continue; // Skip duplicate — already emitted by an earlier template.
      }
      seenStandardRules.add(trimmed);
      templateOutput.push(rule);
    }

    // Only write a section if there is actual content (non-empty, non-comment lines).
    const hasContent = templateOutput.some(
      (r) => r.trim() !== "" && !r.trim().startsWith("#")
    );
    if (!hasContent) continue;

    output.push(`# ${template.category} - ${template.name}`);
    output.push(templateOutput.join("\n"));
    output.push(""); // Blank line between template sections.
  }

  // Custom rules section — appended LAST with HIGHEST priority.
  // IMPORTANT: Custom rules are NOT deduplicated. If the user explicitly writes
  // a rule that also exists in a template, the duplicate at the end is intentional
  // ("last rule wins" in Git). Silently removing it would break user intent.
  const customTrimmed = customRules.trim();
  if (customTrimmed) {
    output.push("# Custom Rules");
    output.push(customTrimmed);
    output.push("");
  }

  // Join, collapse runs of 3+ blank lines to max 2, and ensure exactly one trailing newline.
  const finalOutput = output.join("\n").trim().replace(/\n{3,}/g, "\n\n");

  return finalOutput ? finalOutput + "\n" : "";
}
