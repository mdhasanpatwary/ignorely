# Ignorely — Free .gitignore Generator for Developers

> Generate production-ready `.gitignore` files instantly. Search 500+ templates for Node.js, React, Python, Docker, and more. Free, shareable URLs, and CLI-friendly.

🔗 **Live app:** [ignorely.vercel.app](https://ignorely.vercel.app)

---

## ✨ Features

- **500+ templates** — Powered by the community gitignore repository (via Toptal API), covering every major language, framework, tool, and OS
- **Smart Presets** — One-click stack bundles: *Next.js Fullstack*, *Node Backend*, *React SPA*, *Python / ML*, *Universal Stack*
- **Instant preview** — Live `.gitignore` output with rule count, line count, and file size metrics
- **Shareable URLs** — Every selection is encoded in the URL (`?t=next,node,react`) so you can share exact configurations with your team
- **CLI / API support** — Copy a ready-made `curl` command to pull your `.gitignore` directly in the terminal
- **package.json detection** — Drag and drop a `package.json` onto the page and Ignorely auto-detects your stack
- **Custom rules** — Append your own patterns (e.g. `.env.local`, `dist/`, `*.mp4`) on top of any template
- **Keyboard shortcuts** — Press `/` to jump to search instantly
- **Dark mode** — Fully supported via `prefers-color-scheme`

---

## 🚀 API

Ignorely exposes a public REST endpoint for terminal use — no auth, no rate limit.

**Endpoint**
```
GET /api/generate?t=<comma-separated-template-ids>
```

**Example**
```bash
# Generate a .gitignore for Next.js + Node.js + Docker + env files + OS files
curl -sL "https://ignorely.vercel.app/api/generate?t=next,node,docker,env,os" > .gitignore
```

**Template IDs** match the lowercased keys from the Toptal gitignore API (e.g. `node`, `react`, `python`, `docker`, `visualstudiocode`, `macos`). You can find available IDs by searching in the app.

---

## 🛠 Local Development

**Prerequisites:** Node.js 18+, yarn (or npm/pnpm)

```bash
# Clone the repo
git clone https://github.com/mdhasanpatwary/ignorely.git
cd ignorely

# Install dependencies
yarn install

# Start the dev server
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The app fetches template data from the Toptal gitignore API on startup (cached for 24 hours via Next.js `revalidate`). It works offline with the local curated templates if the API is unreachable.

---

## 📁 Project Structure

```
ignorely/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts        # Public REST API endpoint
│   ├── globals.css             # Design tokens, animations, utilities
│   ├── layout.tsx              # Root layout, metadata, JSON-LD structured data
│   ├── page.tsx                # Home page (server component, fetches templates)
│   ├── robots.ts               # Auto-generated robots.txt
│   └── sitemap.ts              # Auto-generated sitemap.xml
├── components/
│   ├── ClientBuilder.tsx       # Main interactive builder (client component)
│   ├── Header.tsx              # Sticky site header
│   ├── PreviewPanel.tsx        # Live .gitignore preview with copy/download/API actions
│   └── ToggleCard.tsx          # Individual template toggle card
└── lib/
    ├── generator.ts            # Core .gitignore generation logic (dedup, ordering)
    └── templates.ts            # Local curated templates + Smart Presets
```

---

## 🏗 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Icons | [Lucide React](https://lucide.dev) |
| Font | [Geist](https://vercel.com/font) (Geist Sans + Geist Mono) |
| Template source | [Toptal gitignore API](https://www.toptal.com/developers/gitignore) |
| Deployment | [Vercel](https://vercel.com) |

---

## 📦 Deploying

The easiest way to deploy is with [Vercel](https://vercel.com):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/mdhasanpatwary/ignorely)

No environment variables are required. The app is fully static-friendly with server-side template fetching cached at the CDN layer.

---

## 🤝 Contributing

Contributions are welcome! To add or improve a local template, edit `lib/templates.ts`. To update a Smart Preset, update the `SMART_PRESETS` array in the same file.

```bash
# Run linting
yarn lint

# Build for production
yarn build
```

---

## 📄 License

MIT © [mdhasanpatwary](https://github.com/mdhasanpatwary)
