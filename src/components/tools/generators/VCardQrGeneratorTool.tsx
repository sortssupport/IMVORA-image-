"use client";

import { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { buildVCardPayload, type ContactInput } from "@/lib/generators/qr-payloads";
import { QrOutput } from "./QrOutput";
import { Panel, SecondaryButton, TextField, downloadText } from "./ui";

const EMPTY: Required<ContactInput> = {
  firstName: "",
  lastName: "",
  organization: "",
  title: "",
  phone: "",
  email: "",
  website: "",
  street: "",
  city: "",
  region: "",
  postalCode: "",
  country: "",
};

export function VCardQrGeneratorTool() {
  const [form, setForm] = useState(EMPTY);
  const set = (k: keyof ContactInput) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const touched = Object.values(form).some((v) => v.trim());
  const result = touched ? buildVCardPayload(form) : null;
  const fileName =
    [form.firstName, form.lastName].filter((s) => s.trim()).join("-").replace(/[^\w-]+/g, "").toLowerCase() || "contact";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        <Panel
          title="1. Contact details"
          actions={
            <>
              <SecondaryButton
                onClick={() => result?.ok && downloadText(result.payload, `${fileName}.vcf`, "text/vcard")}
                disabled={!result?.ok}
              >
                <Download className="h-3.5 w-3.5" />
                Download .vcf
              </SecondaryButton>
              <SecondaryButton onClick={() => setForm(EMPTY)} disabled={!touched}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </SecondaryButton>
            </>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <TextField id="vc-first" label="First name" value={form.firstName} onChange={set("firstName")} autoComplete="given-name" />
            <TextField id="vc-last" label="Last name" value={form.lastName} onChange={set("lastName")} autoComplete="family-name" />
            <TextField id="vc-org" label="Company" value={form.organization} onChange={set("organization")} autoComplete="organization" />
            <TextField id="vc-title" label="Job title" value={form.title} onChange={set("title")} autoComplete="organization-title" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField id="vc-phone" label="Phone" value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210" type="tel" inputMode="tel" autoComplete="tel" />
            <TextField id="vc-email" label="Email" value={form.email} onChange={set("email")} type="email" inputMode="email" autoComplete="email" />
          </div>
          <TextField id="vc-web" label="Website" value={form.website} onChange={set("website")} placeholder="yourname.com" inputMode="url" autoComplete="url" />
          <TextField id="vc-street" label="Street address" value={form.street} onChange={set("street")} autoComplete="street-address" />
          <div className="grid grid-cols-2 gap-3">
            <TextField id="vc-city" label="City" value={form.city} onChange={set("city")} autoComplete="address-level2" />
            <TextField id="vc-region" label="State / region" value={form.region} onChange={set("region")} autoComplete="address-level1" />
            <TextField id="vc-zip" label="Postal code" value={form.postalCode} onChange={set("postalCode")} autoComplete="postal-code" />
            <TextField id="vc-country" label="Country" value={form.country} onChange={set("country")} autoComplete="country-name" />
          </div>
        </Panel>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-[#AAB4D0]">
          Uses the standard vCard 3.0 format, which Android, iPhone, Outlook and Google Contacts all understand.
          Fewer fields make a smaller code that scans more easily.
        </p>
      </div>
      <div className="lg:col-span-5">
        <QrOutput result={result} fileBase={`imvora-vcard-${fileName}`} />
      </div>
    </div>
  );
}
