"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search, X } from "lucide-react";
import RequestDetail from "@/components/RequestDetail";
import { formatTime, methodBadge, summarize } from "@/lib/format";

function QuickStart({ webhookUrl }) {
  const [copied, setCopied] = useState(false);

  const curl = `curl -X POST ${webhookUrl} \\
  -H "Content-Type: application/json" \\
  -d '{"event": "payment_intent.succeeded", "amount": 4900}'`;

  const copyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-9 text-center">
          <h2 className="serif-display text-4xl text-foreground">
            Your endpoint is live
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            Point any webhook at the URL below — every request lands here the
            moment it arrives.
          </p>
        </div>
        <div className="code-window overflow-hidden rounded-xl">
          <div className="flex items-center justify-between border-b border-[#2e2b27] px-4 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3a3733]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#3a3733]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#3a3733]" />
              </div>
              <span className="font-mono text-xs font-medium text-[#dba98f]">
                cURL
              </span>
            </div>
            <button
              onClick={copyCurl}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a8a49c] transition-colors hover:text-[#faf9f5]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#dba98f]" />
                  <span className="text-[#dba98f]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-[#d6d2c8]">
            <code>{curl}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

const METHODS = ["ALL", "POST", "PUT", "PATCH"];

export default function WebhookData({ webhookDataList, webhook }) {
  const [selectedId, setSelectedId] = useState(null);
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  const webhookUrl = `${
    typeof window !== "undefined" ? window.location.origin : ""
  }/api/webhook/${webhook.id}`;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return webhookDataList.filter((item) => {
      if (methodFilter !== "ALL" && item.method !== methodFilter) return false;
      if (!q) return true;
      const summary = (summarize(item.payload) || "").toLowerCase();
      const raw = JSON.stringify(item.payload ?? "").toLowerCase();
      return (
        summary.includes(q) ||
        item.method.toLowerCase().includes(q) ||
        raw.includes(q)
      );
    });
  }, [webhookDataList, methodFilter, query]);

  const activeItem =
    filtered.find((item) => item.id === selectedId) || filtered[0] || null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
      {/* Left Sidebar: Request Stream */}
      <aside className="flex max-h-[40dvh] w-full shrink-0 flex-col overflow-hidden border-b border-border bg-muted/50 lg:max-h-none lg:w-85 lg:border-b-0 lg:border-r xl:w-90">
        {/* Search & Filter */}
        <div className="flex flex-col gap-2.5 border-b border-border px-3.5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter requests..."
              className="w-full rounded-lg border border-border bg-card py-1.5 pl-8 pr-8 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            {METHODS.map((m) => {
              const active = methodFilter === m;
              return (
                <button
                  key={m}
                  onClick={() => setMethodFilter(m)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {m === "ALL" ? `All (${webhookDataList.length})` : m}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stream List */}
        <div className="flex-1 divide-y divide-border/60 overflow-y-auto">
          {webhookDataList.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
              <span className="relative mb-2.5 flex h-2.5 w-2.5">
                <span className="live-ring absolute inline-flex h-full w-full rounded-full bg-primary" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
              </span>
              <p className="text-xs font-medium text-muted-foreground">
                Listening…
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4 py-12 text-center text-xs text-muted-foreground/70">
              No matching requests
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = activeItem?.id === item.id;
              const summary = summarize(item.payload) || "Incoming Request";
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`webhook-entry flex w-full flex-col gap-1 border-l-2 px-3.5 py-3 text-left transition-colors focus-visible:outline-none ${
                    isSelected
                      ? "border-l-primary bg-primary/10"
                      : "border-l-transparent hover:bg-accent/50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={methodBadge(item.method)}>
                      {item.method}
                    </span>
                    <span
                      className={`min-w-0 flex-1 truncate text-sm font-medium ${
                        isSelected
                          ? "text-primary"
                          : "text-foreground"
                      }`}
                    >
                      {summary}
                    </span>
                  </div>
                  <div className="pl-16.6 font-mono text-xs tabular-nums text-muted-foreground/70">
                    {formatTime(item.timestamp)}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Main Pane: Request Detail or Quick Start */}
      <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
        {webhookDataList.length === 0 ? (
          <QuickStart webhookUrl={webhookUrl} />
        ) : activeItem ? (
          <RequestDetail item={activeItem} webhookUrl={webhookUrl} />
        ) : (
          <div className="flex flex-1 items-center justify-center p-10 text-sm text-muted-foreground">
            Select a request
          </div>
        )}
      </section>
    </div>
  );
}
