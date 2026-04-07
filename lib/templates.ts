import { FileJson, Atom, Triangle, Container, Key, Code, Monitor, LucideIcon, Layers, Globe, Server, Package } from "lucide-react";

export type Category = "Languages" | "Frameworks" | "Tools" | "System" | "Community";

export type Template = {
  id: string;
  category: Category;
  name: string;
  description?: string;
  icon?: LucideIcon;
  rules: string[];
  popular?: boolean;
};

export type SmartPreset = {
  id: string;
  name: string;
  description: string;
  templateIds: string[];
  icon: LucideIcon;
  color: string; // tailwind gradient class pair
};

export const SMART_PRESETS: SmartPreset[] = [
  {
    id: "next-fullstack",
    name: "Next.js Fullstack",
    description: "Next.js + Node + React + Env + OS",
    templateIds: ["next", "node", "react", "env", "os"],
    icon: Triangle,
    color: "from-violet-500 to-indigo-600",
  },
  {
    id: "node-backend",
    name: "Node Backend",
    description: "Node.js + Env + Docker + OS",
    templateIds: ["node", "env", "docker", "os"],
    icon: Server,
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: "react-spa",
    name: "React SPA",
    description: "React + Env + OS files",
    templateIds: ["react", "env", "os"],
    icon: Atom,
    color: "from-cyan-500 to-blue-600",
  },
  {
    id: "python-ml",
    name: "Python / ML",
    description: "Python + Jupyter + Env + OS",
    templateIds: ["python", "jupyter", "env", "os"],
    icon: Layers,
    color: "from-amber-500 to-orange-600",
  },
  {
    id: "fullstack-universal",
    name: "Universal Stack",
    description: "Node + Docker + Env + VS Code + OS",
    templateIds: ["node", "docker", "env", "vscode", "os"],
    icon: Globe,
    color: "from-pink-500 to-rose-600",
  },
];

export const TEMPLATES: Template[] = [
  {
    id: "node",
    category: "Languages",
    name: "Node.js",
    description: "Ignore node_modules, npm & yarn logs",
    icon: FileJson,
    rules: ["node_modules/", "npm-debug.log*", "yarn-debug.log*", "yarn-error.log*", ".npm/"],
    popular: true,
  },
  {
    id: "react",
    category: "Frameworks",
    name: "React",
    description: "Build output and cache directories",
    icon: Atom,
    rules: ["build/", ".cache/"],
    popular: true,
  },
  {
    id: "next",
    category: "Frameworks",
    name: "Next.js",
    description: ".next build folder and static output",
    icon: Triangle,
    rules: [".next/", "out/"],
    popular: true,
  },
  {
    id: "docker",
    category: "Tools",
    name: "Docker",
    description: "Docker override and environment files",
    icon: Container,
    rules: [".dockerignore", "docker-compose.override.yml"],
    popular: true,
  },
  {
    id: "env",
    category: "System",
    name: "Environment",
    description: "All .env files and local secrets",
    icon: Key,
    rules: [".env", ".env.local", ".env.development.local", ".env.test.local", ".env.production.local"],
    popular: true,
  },
  {
    id: "vscode",
    category: "Tools",
    name: "VS Code",
    description: "Editor settings, keep shared configs",
    icon: Code,
    rules: [".vscode/", "!.vscode/settings.json", "!.vscode/tasks.json", "!.vscode/launch.json", "!.vscode/extensions.json"],
  },
  {
    id: "os",
    category: "System",
    name: "System / OS",
    description: "macOS, Windows system junk files",
    icon: Monitor,
    rules: [".DS_Store", ".AppleDouble", ".LSOverride", "Thumbs.db", "ehthumbs.db"],
    popular: true,
  },
  {
    id: "python",
    category: "Languages",
    name: "Python",
    description: "Bytecode, virtualenv, dist folders",
    icon: Package,
    rules: ["__pycache__/", "*.py[cod]", "*$py.class", "dist/", "build/", "*.egg-info/", ".env/", "venv/", ".venv/", "env/"],
    popular: true,
  },
  {
    id: "jupyter",
    category: "Tools",
    name: "Jupyter",
    description: "Notebook checkpoints and cache",
    icon: Layers,
    rules: [".ipynb_checkpoints/", "*.ipynb_checkpoints", "profile_default/", "ipython_config.py"],
  },
];
