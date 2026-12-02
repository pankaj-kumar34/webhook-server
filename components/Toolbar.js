"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import {
  Check,
  Copy,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
  Zap,
} from "lucide-react";

export default function Toolbar({
  webhook,
  onRefresh,
  onClear,
  onSendTest,
  sendingTest = false,
  count = 0,
  connected = false,
}) {
  const [copied, setCopied] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  const webhookUrl = `${
    typeof window !== "undefined" ? window.location.origin : ""
  }/api/webhook/${webhook.id}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="flex h-15 w-full items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Brand + Endpoint Pill */}
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Zap className="h-4 w-4" />
            </div>
            <span className="font-display text-[1.35rem] font-semibold leading-none tracking-tight text-foreground">
              HookPulse
            </span>
          </div>

          <button
            onClick={copyToClipboard}
            title={webhookUrl}
            className="group hidden min-w-0 max-w-xl items-center gap-2.5 rounded-lg border border-border bg-muted px-3 py-1.5 text-left transition-all hover:border-primary/45 hover:bg-accent sm:flex"
          >
            <span
              className="relative flex h-2 w-2 shrink-0"
              title={connected ? "Live" : "Reconnecting"}
            >
              {connected && (
                <span className="live-ring absolute inline-flex h-full w-full rounded-full bg-[#5db8a6]" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  connected
                    ? "bg-[#5db8a6]"
                    : "bg-muted-foreground/40"
                }`}
              />
            </span>
            <span className="truncate font-mono text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
              {copied ? (
                <span className="text-primary">Copied to clipboard</span>
              ) : (
                webhookUrl
              )}
            </span>
            {copied ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-primary" />
            )}
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1">
          {onSendTest && (
            <button
              onClick={onSendTest}
              disabled={sendingTest}
              className="mr-1.5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">
                {sendingTest ? "Sending…" : "Send Test"}
              </span>
            </button>
          )}

          <button
            onClick={onRefresh}
            title="New endpoint"
            aria-label="New endpoint"
            className="group flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RefreshCw className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" />
          </button>

          {count > 0 && (
            <button
              onClick={onClear}
              title="Clear requests"
              aria-label="Clear requests"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-[#c64545]/10 hover:text-[#c64545]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={toggleTheme}
            title="Toggle theme"
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Sun className="hidden h-4 w-4 dark:block" />
            <Moon className="block h-4 w-4 dark:hidden" />
          </button>
        </div>
      </div>
    </header>
  );
}
