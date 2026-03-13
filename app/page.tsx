"use client";

import { useState, useEffect, FormEvent } from "react";
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  Zap,
  Sparkles,
} from "lucide-react";

interface UrlEntry {
  shortUrl: string;
  originalUrl: string;
  slug: string;
  createdAt: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UrlEntry | null>(null);
  const [history, setHistory] = useState<UrlEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nag-history");
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      /* ignore */
    }
  }, []);

  const shortenUrl = async (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    let normalized = url.trim();
    if (!/^https?:\/\//i.test(normalized)) {
      normalized = "https://" + normalized;
    }

    setError("");
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to shorten URL");

      const entry: UrlEntry = {
        shortUrl: data.shortUrl,
        originalUrl: data.originalUrl,
        slug: data.slug,
        createdAt: new Date().toISOString(),
      };

      setResult(entry);

      const updated = [entry, ...history].slice(0, 20);
      setHistory(updated);
      localStorage.setItem("nag-history", JSON.stringify(updated));
      setUrl("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearHistory = () => {
    setHistory([]);
    setResult(null);
    localStorage.removeItem("nag-history");
  };

  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:28px_28px]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-gradient-to-br from-purple-600/20 via-violet-600/10 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-gradient-to-tl from-indigo-600/10 to-transparent blur-3xl" />

      <div className="relative z-10 mx-auto max-w-2xl px-4 py-16 sm:py-24">

        <header className="mb-14 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-1.5 text-sm font-medium text-purple-300">
            <Zap className="h-3.5 w-3.5" />
            <span>Serverless - Edge - Sub-100ms</span>
          </div>

          <h1 className="mb-4 text-5xl font-extrabold tracking-tight sm:text-6xl">
            <span className="bg-gradient-to-r from-white via-purple-100 to-purple-300 bg-clip-text text-transparent">
              nag
            </span>
            <span className="text-purple-500">.</span>
            <span className="bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
              short
            </span>
          </h1>

          <p className="mx-auto max-w-md text-lg text-gray-400">
            Shorten any URL instantly with a custom nags suffix
          </p>
        </header>

        <section className="rounded-2xl border border-gray-800/80 bg-gray-900/60 p-6 shadow-2xl shadow-purple-500/5 backdrop-blur-xl sm:p-8">
          <form onSubmit={shortenUrl} className="space-y-4">
            <div className="group relative">
              <Link2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-purple-400" />
              <input
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError("");
                }}
                placeholder="https://example.com/some-really-long-url..."
                className="w-full rounded-xl border border-gray-700/80 bg-gray-800/60 py-4 pl-12 pr-4 text-white placeholder:text-gray-500 transition-all duration-200 focus:border-purple-500/40 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 py-4 font-semibold text-white shadow-lg shadow-purple-500/20 transition-all duration-200 hover:from-purple-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Shortening...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Shorten URL</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-emerald-400/80">
                Shortened Successfully
              </p>

              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1 rounded-lg border border-gray-700/50 bg-gray-900/80 p-3">
                  <code className="block truncate font-mono text-base text-emerald-300 sm:text-lg">
                    {result.shortUrl}
                  </code>
                </div>

                <button
                  onClick={() => copyToClipboard(result.shortUrl, "result")}
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 transition-all duration-150 hover:bg-emerald-500/20"
                  title="Copy to clipboard"
                >
                  {copiedId === "result" ? (
                    <Check className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Copy className="h-5 w-5 text-emerald-400" />
                  )}
                </button>

                <a
                  href={result.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 transition-all duration-150 hover:bg-emerald-500/20"
                  title="Open link"
                >
                  <ExternalLink className="h-5 w-5 text-emerald-400" />
                </a>
              </div>

              <p className="mt-3 truncate text-xs text-gray-500">
                {result.originalUrl}
              </p>
            </div>
          )}
        </section>

        {history.length > 0 && (
          <section className="mt-6 rounded-2xl border border-gray-800/80 bg-gray-900/60 p-6 backdrop-blur-xl sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-200">
                Recent Links
                <span className="rounded-full bg-gray-800 px-2 py-0.5 text-xs text-gray-400">
                  {history.length}
                </span>
              </h2>
              <button
                onClick={clearHistory}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-gray-500 transition-colors duration-200 hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear all
              </button>
            </div>

            <ul className="space-y-2">
              {history.map((entry, i) => (
                <li
                  key={entry.slug + i}
                  className="group flex items-center gap-3 rounded-xl p-3 transition-all duration-150 hover:bg-gray-800/40"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10">
                    <Link2 className="h-3.5 w-3.5 text-purple-400" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-sm text-purple-300">
                      {entry.shortUrl.replace(/^https?:\/\//, "")}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-gray-600">
                      {entry.originalUrl}
                    </span>
                  </span>

                  <span className="flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                    <button
                      onClick={() => copyToClipboard(entry.shortUrl, "h-" + i)}
                      className="rounded-lg p-2 transition-colors hover:bg-gray-700/50"
                      title="Copy"
                    >
                      {copiedId === "h-" + i ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-gray-400" />
                      )}
                    </button>
                    <a
                      href={entry.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-2 transition-colors hover:bg-gray-700/50"
                      title="Open"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className="mt-16 space-y-3 text-center">
          <div className="flex items-center justify-center gap-4 text-xs text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </span>
          </div>
          <p className="text-xs text-gray-700">
            Built with Next.js and Upstash Redis on Vercel Edge
          </p>
        </footer>

      </div>
    </main>
  );
}