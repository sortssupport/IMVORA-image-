"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { buildBusinessPayload, type BusinessInput } from "@/lib/generators/qr-payloads";
import { QrOutput } from "./QrOutput";
import { Panel, SecondaryButton, TextField } from "./ui";

const EMPTY: Required<BusinessInput> = {
  name: "",
  phone: "",
  email: "",
  website: "",
  street: "",
  city: "",
  region: "",
  postalCode: "",
  country: "",
};

export function BusinessQrGeneratorTool() {
  const [form, setForm] = useState(EMPTY);
  const set = (k: keyof BusinessInput) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const touched = Object.values(form).some((v) => v.trim());
  const result = touched ? buildBusinessPayload(form) : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        <Panel
          title="1. Business details"
          actions={
            <SecondaryButton onClick={() => setForm(EMPTY)} disabled={!touched}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </SecondaryButton>
          }
        >
          <TextField id="biz-name" label="Business name" value={form.name} onChange={set("name")} placeholder="Sunrise Bakery" maxLength={80} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField id="biz-phone" label="Phone" value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210" inputMode="tel" type="tel" />
            <TextField id="biz-email" label="Email" value={form.email} onChange={set("email")} placeholder="hello@business.com" type="email" inputMode="email" />
          </div>
          <TextField id="biz-web" label="Website" value={form.website} onChange={set("website")} placeholder="business.com" inputMode="url" />
          <TextField id="biz-street" label="Street address" value={form.street} onChange={set("street")} placeholder="12 MG Road" />
          <div className="grid grid-cols-2 gap-3">
            <TextField id="biz-city" label="City" value={form.city} onChange={set("city")} />
            <TextField id="biz-region" label="State / region" value={form.region} onChange={set("region")} />
            <TextField id="biz-zip" label="Postal code" value={form.postalCode} onChange={set("postalCode")} />
            <TextField id="biz-country" label="Country" value={form.country} onChange={set("country")} />
          </div>
        </Panel>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-[#AAB4D0]">
          The QR code stores your details as a contact card. When customers scan it, their phone offers to save
          your business with one tap. Print it on flyers, shop counters, packaging or business cards.
        </p>
      </div>
      <div className="lg:col-span-5">
        <QrOutput result={result} fileBase="imvora-business-qr" />
      </div>
    </div>
  );
}
