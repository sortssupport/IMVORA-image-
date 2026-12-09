"use client";

import { useState } from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import { buildWhatsAppPayload } from "@/lib/generators/qr-payloads";
import { QrOutput } from "./QrOutput";
import { Field, Panel, SecondaryButton, TextField, inputClass } from "./ui";

export function WhatsAppQrGeneratorTool() {
  const [countryCode, setCountryCode] = useState("91");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const result = phone.trim() ? buildWhatsAppPayload(countryCode, phone, message) : null;
  const link = result?.ok ? result.payload : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        <Panel
          title="1. WhatsApp number and message"
          actions={
            <SecondaryButton onClick={() => { setPhone(""); setMessage(""); }} disabled={!phone && !message}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </SecondaryButton>
          }
        >
          <div className="grid grid-cols-[110px_1fr] gap-3">
            <TextField id="wa-cc" label="Country code" value={countryCode} onChange={setCountryCode} placeholder="91" inputMode="tel" maxLength={5} />
            <TextField id="wa-phone" label="Phone number" value={phone} onChange={setPhone} placeholder="98765 43210" inputMode="tel" maxLength={20} />
          </div>
          <p className="-mt-2 text-[11px] text-slate-500 dark:text-[#AAB4D0]/80">
            Enter the country code without + (India 91, USA/Canada 1, UK 44, UAE 971) and the number without the leading 0.
          </p>
          <Field label="Pre-filled message (optional)" htmlFor="wa-msg" hint={`${message.length}/500 characters. The chat opens with this text ready to send.`}>
            <textarea id="wa-msg" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={500} placeholder="Hi! I'd like to know more about…" className={`${inputClass} resize-y`} />
          </Field>
          {link && (
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3 text-xs break-all">
              <span className="font-semibold text-slate-700 dark:text-[#F8FAFC]">Chat link: </span>
              <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#7828F5] dark:text-[#12D9F5] underline">
                {link}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          )}
        </Panel>
      </div>
      <div className="lg:col-span-5">
        <QrOutput result={result} fileBase="imvora-whatsapp-qr" />
      </div>
    </div>
  );
}
