"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { buildTextPayload } from "@/lib/generators/qr-payloads";
import { QrOutput } from "./QrOutput";
import { Field, Panel, SecondaryButton, inputClass } from "./ui";

const EXAMPLES = [
  { label: "Website", value: "https://imvora.sortstoolstack.in" },
  { label: "Email", value: "mailto:hello@example.com" },
  { label: "Phone", value: "tel:+919876543210" },
  { label: "SMS", value: "SMSTO:+919876543210:Hello!" },
];

export function QrCodeGeneratorTool() {
  const [text, setText] = useState("");
  const result = text.trim() ? buildTextPayload(text) : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        <Panel
          title="1. Enter a URL or text"
          actions={
            <SecondaryButton onClick={() => setText("")} disabled={!text}>
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </SecondaryButton>
          }
        >
          <Field
            label="Content"
            htmlFor="qr-text"
            hint={`${text.length.toLocaleString("en")} characters. Shorter content makes a simpler, easier-to-scan code.`}
          >
            <textarea
              id="qr-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              maxLength={2900}
              placeholder="https://example.com or any text"
              className={`${inputClass} resize-y`}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-[#AAB4D0]">Examples:</span>
            {EXAMPLES.map((ex) => (
              <SecondaryButton key={ex.label} onClick={() => setText(ex.value)}>
                {ex.label}
              </SecondaryButton>
            ))}
          </div>
        </Panel>
      </div>
      <div className="lg:col-span-5">
        <QrOutput result={result} fileBase="imvora-qr-code" />
      </div>
    </div>
  );
}
