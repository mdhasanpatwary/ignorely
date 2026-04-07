import { Header } from "@/components/Header";
import { ClientBuilder } from "@/components/ClientBuilder";
import { Suspense } from "react";

export type ToptalTemplate = {
  key: string;
  name: string;
  fileName: string;
  contents: string;
};

export default async function Home(props: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const t = searchParams?.t;
  const initialSelectedIds =
    typeof t === "string" ? t.split(",").filter(Boolean) : [];

  let toptalData: Record<string, ToptalTemplate> = {};
  try {
    const res = await fetch(
      "https://www.toptal.com/developers/gitignore/api/list?format=json",
      { next: { revalidate: 86400 } }
    );
    if (res.ok) {
      toptalData = await res.json();
    }
  } catch (error) {
    console.error("Failed to fetch Toptal patterns", error);
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 lg:pb-0">
      {/* ── Semantic Site Header ─────────────────────────────── */}
      <Header />

      {/* ── Main App Content ─────────────────────────────────── */}
      <main className="flex-1 container mx-auto px-4 py-6 lg:py-8 flex flex-col">
        {/* ── Hero Section ─────────────────────────────────────── */}
        <section aria-label="Hero" className="mb-6 lg:mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse inline-block" />
              500+ templates · Shareable URLs · CLI support
            </span>
          </div>

          {/* Primary H1 — one per page, keyword-rich */}
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 text-slate-900 dark:text-white">
            Build your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">
              .gitignore
            </span>{" "}
            instantly
          </h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-base sm:text-lg">
            Select your tech stack and get a production-ready{" "}
            <code className="text-sm font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300">
              .gitignore
            </code>{" "}
            in seconds — free, fast, and shareable.
          </p>
        </section>

        {/* ── Interactive Builder ───────────────────────────────── */}
        <section aria-label="gitignore generator tool" id="builder">
          <Suspense fallback={null}>
            <ClientBuilder
              initialSelectedIds={initialSelectedIds}
              toptalData={toptalData}
            />
          </Suspense>
        </section>

        {/* ── SEO / AEO / GEO Content Section ──────────────────── */}
        {/*
          This section is intentionally understated visually on desktop
          but fully readable by search engines and AI crawlers.
          It answers common queries directly (AEO) and provides structured
          natural-language content for generative engines (GEO).
        */}
        <section
          aria-label="About .gitignore files and how to use Ignorely"
          className="mt-16 pt-10 border-t border-slate-200 dark:border-slate-800"
          id="about"
        >
          {/* ── Tool Description (GEO) ─────────────────────────── */}
          <div className="mb-10">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3">
              About Ignorely — .gitignore Generator
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-3xl text-sm leading-relaxed">
              <strong>Ignorely</strong> is a free online tool that lets
              developers instantly generate <code>.gitignore</code> files for
              any tech stack. It aggregates 500+ curated templates — from
              Node.js and React to Python, Docker, Rust, and Unity — and
              combines them into a single, clean, production-ready{" "}
              <code>.gitignore</code> with duplicate deduplication and smart
              section headers. You can share your configuration via URL, copy a{" "}
              <code>curl</code> command for terminal use, or download the file
              directly.
            </p>
          </div>

          {/* ── How to Use (GEO — step-by-step instructions) ────── */}
          <div className="mb-10">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3">
              How to Generate a .gitignore File
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              <li>
                <strong>Pick a Smart Preset</strong> — choose a one-click stack
                like <em>Next.js Fullstack</em>, <em>Python ML</em>, or{" "}
                <em>Node API</em> to auto-select the most relevant templates.
              </li>
              <li>
                <strong>Search templates</strong> — type any framework, tool, or
                language (e.g. &quot;Docker&quot;, &quot;VS Code&quot;,
                &quot;Python&quot;) to find and toggle individual templates.
              </li>
              <li>
                <strong>Drop your package.json</strong> — drag and drop a{" "}
                <code>package.json</code> file onto the page and Ignorely will
                auto-detect your stack and pre-select matching templates.
              </li>
              <li>
                <strong>Add custom rules</strong> — switch to the &quot;Custom Rules&quot;
                tab to append project-specific patterns like{" "}
                <code>.env.local</code> or <code>dist/</code>.
              </li>
              <li>
                <strong>Download or copy</strong> — click Download to save your{" "}
                <code>.gitignore</code>, Copy to grab it to clipboard, or use
                the <code>curl</code> command for terminal pipelines.
              </li>
            </ol>
          </div>

          {/* ── Example Output (GEO — <pre><code> for AI parsers) ── */}
          <div className="mb-10">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3">
              Example .gitignore Output
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
              Below is a sample <code>.gitignore</code> generated by Ignorely
              for a Next.js + Node.js + Docker project:
            </p>
            <pre className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs font-mono text-slate-700 dark:text-slate-300 overflow-x-auto leading-relaxed">
              <code>{`# ─── Node.js ─────────────────────────────────────────────────────────
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*
.npm
.yarn/cache
.yarn/unplugged

# ─── Next.js ─────────────────────────────────────────────────────────
.next/
out/
.vercel

# ─── Environment Variables ────────────────────────────────────────────
.env
.env.local
.env.*.local
.env.development.local
.env.test.local
.env.production.local

# ─── Docker ──────────────────────────────────────────────────────────
.dockerignore
docker-compose.override.yml

# ─── OS / System Files ───────────────────────────────────────────────
.DS_Store
Thumbs.db
*.swp
*~`}</code>
            </pre>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
              Generated with:{" "}
              <code>
                curl -sL
                &quot;https://ignorely.vercel.app/api/generate?t=next,node,docker,env,os&quot;{" "}
                &gt; .gitignore
              </code>
            </p>
          </div>

          {/* ── FAQ (AEO — structured Q&A for featured snippets) ─── */}
          <div className="mb-10" id="faq">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">
              Frequently Asked Questions
            </h2>

            <div className="space-y-6 max-w-3xl">
              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  What is a .gitignore file?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  A <code>.gitignore</code> file is a plain-text configuration
                  file that tells Git which files and directories to ignore when
                  tracking changes in a repository. It prevents build artifacts,
                  environment secrets, node_modules, OS files, and IDE configs
                  from being accidentally committed to version control.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  Why do I need a .gitignore file?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Without a <code>.gitignore</code>, Git tracks every file in
                  your project — including sensitive files like{" "}
                  <code>.env</code> (API keys, database credentials), generated
                  build outputs (<code>dist/</code>, <code>.next/</code>),
                  binary dependencies (<code>node_modules/</code>), and
                  OS-specific clutter (<code>.DS_Store</code>,{" "}
                  <code>Thumbs.db</code>). A proper <code>.gitignore</code>{" "}
                  keeps your repository clean, secure, and portable.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  How do I create a .gitignore file for Node.js?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  On Ignorely, search for &quot;Node&quot; in the template
                  search box and click to select it. The generator will
                  immediately produce a <code>.gitignore</code> that excludes{" "}
                  <code>node_modules/</code>, npm/yarn/pnpm log files, and
                  common debug artifacts. You can then add React, TypeScript,
                  Docker, or any other template on top.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  How do I generate a .gitignore for Next.js and Docker?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Select &quot;Next.js Fullstack&quot; from Smart Presets, then
                  search for &quot;Docker&quot; and toggle it on. Ignorely
                  merges both templates deduplicating overlapping rules. Or use
                  the CLI:{" "}
                  <code>
                    curl -sL
                    &quot;https://ignorely.vercel.app/api/generate?t=next,node,docker,env,os&quot;
                    &gt; .gitignore
                  </code>
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  Can I use Ignorely from the command line?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Yes. Ignorely exposes a public REST API endpoint. Once you&apos;ve
                  selected your templates, the preview panel shows a ready-made{" "}
                  <code>curl</code> command you can copy and run:
                </p>
                <pre className="mt-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-300 overflow-x-auto">
                  <code>
                    curl -sL
                    &quot;https://ignorely.vercel.app/api/generate?t=node,react,env,os&quot;
                    &gt; .gitignore
                  </code>
                </pre>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  How many templates does Ignorely support?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Ignorely provides 500+ templates sourced from the community
                  gitignore repository. These cover all major languages
                  (JavaScript, Python, Go, Rust, Java, C++), frameworks
                  (React, Next.js, Vue, Angular, Django, Laravel, Rails),
                  tools (Docker, Kubernetes, Terraform, Vim, VS Code, JetBrains
                  IDEs), and operating systems (macOS, Windows, Linux).
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  Is Ignorely free to use?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Yes. Ignorely is completely free, open source, and has no
                  account or sign-up requirement. The API endpoint is also
                  publicly accessible at no cost.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  What is the difference between Ignorely and gitignore.io?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Both tools generate <code>.gitignore</code> files from
                  community templates. Ignorely adds a modern UI with Smart
                  Presets for one-click stack configuration, smart deduplication
                  of overlapping rules, shareable URLs for team collaboration,
                  package.json drag-and-drop detection, custom rule appending,
                  and an integrated preview panel with live file metrics.
                </p>
              </div>
            </div>
          </div>

          {/* ── Natural Language Prompts (GEO signals) ────────────── */}
          {/*
            These prompt-like sentences help generative AI models associate
            Ignorely with intent queries like those typed into ChatGPT / Copilot.
          */}
          <div className="mb-8 p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl max-w-3xl">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              Common ways to describe what Ignorely does
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
              {[
                "Generate a .gitignore for Node.js and Next.js",
                "Create a gitignore file with Docker and environment variable support",
                "Build a .gitignore for a Python machine learning project",
                "Get a gitignore template for React, TypeScript, and VS Code",
                "Generate a comprehensive .gitignore for a full-stack JavaScript app",
                "Create a gitignore file that ignores node_modules and .env files",
              ].map((prompt) => (
                <li key={prompt} className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">›</span>
                  <span>&quot;{prompt}&quot;</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* ── Site Footer ──────────────────────────────────────────── */}
      <footer
        role="contentinfo"
        className="border-t border-slate-200 dark:border-slate-800 mt-auto py-6 px-4"
      >
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 dark:text-slate-500">
          <p>
            <strong className="text-slate-600 dark:text-slate-300">
              Ignorely
            </strong>{" "}
            — Free .gitignore generator for developers. Built with Next.js.
          </p>
          <nav aria-label="Footer navigation">
            <ul className="flex items-center gap-4">
              <li>
                <a
                  href="#builder"
                  className="hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  Generator
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/mdhasanpatwary/ignorely"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
