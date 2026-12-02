"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import {
  buildCurl,
  formatTime,
  highlightJson,
  jsonToPlain,
  methodBadge,
  summarize,
} from "@/lib/format";

export default function RequestDetail({ item, webhookUrl }) {
  const [activeTab, setActiveTab] = useState("payload");
  const [copiedType, setCopiedType] = useState(null);

  if (!item) return null;

  const headers = item.headers || {};
  const headerEntries = Object.entries(headers);
  const headerCount = headerEntries.length;
  const summary = summarize(item.payload) || "Incoming Request";

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1800);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const copyButtonClass =
    "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/45 hover:text-primary";

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-background">
      {/* Detail Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 pt-5 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={methodBadge(item.method)}>{item.method}</span>
          <h2 className="serif-display truncate text-2xl text-foreground">
            {summary}
          </h2>
          <span className="hidden font-mono text-xs tabular-nums text-muted-foreground/70 sm:inline">
            {formatTime(item.timestamp)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => copyText(jsonToPlain(item.payload), "json")}
            className={copyButtonClass}
          >
            {copiedType === "json" ? (
              <Check className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedType === "json" ? "Copied" : "Copy JSON"}</span>
          </button>
          <button
            onClick={() => copyText(buildCurl(webhookUrl, item), "curl")}
            className={copyButtonClass}
          >
            {copiedType === "curl" ? (
              <Check className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Terminal className="h-3.5 w-3.5" />
            )}
            <span>{copiedType === "curl" ? "Copied" : "Copy cURL"}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-border px-6">
        {["payload", "headers", "raw"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2 border-b-2 py-2.5 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>{tab}</span>
            {tab === "headers" && (
              <span className="rounded-full bg-primary/12 px-2 py-0.5 font-mono text-xs tabular-nums text-primary">
                {headerCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        {activeTab === "payload" && (
          <div className="code-window overflow-x-auto rounded-xl p-5">
            <pre className="font-mono text-sm leading-relaxed">
              <code
                dangerouslySetInnerHTML={{
                  __html: highlightJson(item.payload),
                }}
              />
            </pre>
          </div>
        )}

        {activeTab === "headers" && (
          <div className="code-window overflow-hidden rounded-xl">
            {headerCount === 0 ? (
              <p className="p-5 text-sm text-[#a8a49c]">No headers captured.</p>
            ) : (
              <table className="w-full border-collapse text-left">
                <tbody className="divide-y divide-[#2e2b27] font-mono text-sm">
                  {headerEntries.map(([key, val]) => (
                    <tr
                      key={key}
                      className="hover:bg-[#1f1d1a]"
                    >
                      <td className="w-56 px-4 py-2.5 align-top text-[#a8a49c]">
                        {key}
                      </td>
                      <td className="break-all px-4 py-2.5 text-[#96b0cf]">
                        {String(val)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "raw" && (
          <div className="code-window overflow-x-auto rounded-xl p-5">
            <pre className="whitespace-pre-wrap break-all font-mono text-sm leading-relaxed text-[#d6d2c8]">
              {item.payload == null
                ? "(empty body)"
                : typeof item.payload === "string"
                  ? item.payload
                  : JSON.stringify(item.payload)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
