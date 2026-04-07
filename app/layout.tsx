import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const APP_URL = "https://ignorely.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Ignorely — Free .gitignore Generator for Developers",
    template: "%s | Ignorely",
  },
  description:
    "Generate production-ready .gitignore files instantly. Search 500+ templates for Node.js, React, Python, Docker, and more. Free, fast, shareable URLs, and CLI-friendly.",
  keywords: [
    ".gitignore generator",
    "gitignore file",
    "create gitignore",
    "gitignore templates",
    "node gitignore",
    "react gitignore",
    "python gitignore",
    "docker gitignore",
    "developer tools",
    "git tools",
    "gitignore builder",
    "free gitignore generator",
  ],
  authors: [{ name: "Ignorely" }],
  creator: "Ignorely",
  publisher: "Ignorely",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: APP_URL,
  },
  openGraph: {
    type: "website",
    url: APP_URL,
    title: "Ignorely — Free .gitignore Generator for Developers",
    description:
      "Generate a perfect .gitignore in seconds. 500+ templates for Node.js, React, Python, Docker and more. Shareable URLs and CLI support included.",
    siteName: "Ignorely",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ignorely — Free .gitignore Generator for Developers",
    description:
      "Generate a perfect .gitignore in seconds. 500+ templates, shareable URLs, CLI support. Free & open source.",
    creator: "@ignorely",
  },
  category: "technology",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Ignorely",
  url: APP_URL,
  description:
    "Ignorely is a free online .gitignore generator for developers. Select your tech stack from 500+ templates including Node.js, React, Python, Docker, and more to instantly generate a production-ready .gitignore file. Supports shareable URLs and CLI integration.",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  keywords:
    ".gitignore generator, gitignore templates, create gitignore, node gitignore, react gitignore, python gitignore, docker gitignore, developer tools, git tools",
  featureList: [
    "500+ gitignore templates",
    "Smart presets for popular stacks",
    "Shareable URLs",
    "CLI curl command generation",
    "Custom rule support",
    "package.json auto-detection",
    "Instant download",
  ],
  isAccessibleForFree: true,
  inLanguage: "en",
  author: {
    "@type": "Organization",
    name: "Ignorely",
    url: APP_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
