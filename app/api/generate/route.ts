import { generateGitignore } from "@/lib/generator";
import { TEMPLATES, Template } from "@/lib/templates";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const t = searchParams.get("t");
  
  if (!t) {
    return new Response("# Please provide template ids, e.g. /api/generate?t=node,react\n", {
      status: 400,
      headers: { "Content-Type": "text/plain" },
    });
  }

  const selectedIds = t.split(",").map(id => id.trim().toLowerCase()).filter(Boolean);

  let toptalData: Record<string, { name: string; contents: string }> = {};
  try {
    const res = await fetch("https://www.toptal.com/developers/gitignore/api/list?format=json", { 
      next: { revalidate: 86400 } 
    });
    if (res.ok) {
      toptalData = await res.json();
    }
  } catch (error) {
    console.error("Failed to fetch Toptal patterns inside API Route", error);
  }

  const combinedTemplates: Template[] = TEMPLATES.map((t) => ({ ...t, rules: [...t.rules] }));
  const localIds = new Set(TEMPLATES.map((tmpl) => tmpl.id));
  const toptalOnlyIds = new Set<string>();

  for (const key in toptalData) {
    const normalized = key.toLowerCase();
    if (!localIds.has(normalized)) {
      // Only ADD templates not already defined locally — never overwrite curated rules.
      combinedTemplates.push({
        id: normalized,
        name: toptalData[key].name,
        category: "Community",
        rules: toptalData[key].contents.split("\n"),
      });
      toptalOnlyIds.add(normalized);
    }
    // Keys matching a local template are intentionally ignored.
  }

  const outputContent = generateGitignore(
    combinedTemplates,
    selectedIds,
    "",
    (id) => toptalOnlyIds.has(id)
  );

  if (!outputContent) {
    return new Response("# No valid templates found for: " + t + "\n", {
      status: 404,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return new Response(outputContent, {
    status: 200,
    headers: {
      "Content-Type": "text/plain",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
