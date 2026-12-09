"use client";

import { useState } from "react";
import { Eye, EyeOff, RotateCcw } from "lucide-react";
import { buildWifiPayload, type WifiEncryption } from "@/lib/generators/qr-payloads";
import { QrOutput } from "./QrOutput";
import { Field, Panel, SecondaryButton, TextField, Toggle, inputClass } from "./ui";

export function WifiQrGeneratorTool() {
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [encryption, setEncryption] = useState<WifiEncryption>("WPA");
  const [hidden, setHidden] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const touched = ssid.trim() || password;
  const result = touched ? buildWifiPayload({ ssid, password, encryption, hidden }) : null;

  const reset = () => {
    setSsid("");
    setPassword("");
    setEncryption("WPA");
    setHidden(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        <Panel
          title="1. Wi-Fi network details"
          actions={
            <SecondaryButton onClick={reset} disabled={!touched}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </SecondaryButton>
          }
        >
          <TextField id="wifi-ssid" label="Network name (SSID)" value={ssid} onChange={setSsid} placeholder="My Home Wi-Fi" maxLength={32} hint="Exactly as it appears in your Wi-Fi list, including capital letters." />
          <Field label="Security" htmlFor="wifi-enc">
            <select id="wifi-enc" value={encryption} onChange={(e) => setEncryption(e.target.value as WifiEncryption)} className={inputClass}>
              <option value="WPA">WPA / WPA2 / WPA3 (most networks)</option>
              <option value="WEP">WEP (old routers)</option>
              <option value="nopass">None (open network)</option>
            </select>
          </Field>
          {encryption !== "nopass" && (
            <Field label="Password" htmlFor="wifi-pass" hint={encryption === "WPA" ? "WPA passwords are 8–63 characters." : undefined}>
              <div className="flex gap-2">
                <input
                  id="wifi-pass"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={63}
                  className={inputClass}
                />
                <SecondaryButton onClick={() => setShowPassword((v) => !v)} label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </SecondaryButton>
              </div>
            </Field>
          )}
          <Toggle id="wifi-hidden" label="This is a hidden network" checked={hidden} onChange={setHidden} />
        </Panel>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-[#AAB4D0]">
          Guests scan the code with their phone camera and tap to join. Android and iPhone (iOS 11+) cameras
          support Wi-Fi QR codes. Your password stays in your browser and is never sent anywhere.
        </p>
      </div>
      <div className="lg:col-span-5">
        <QrOutput result={result} fileBase="imvora-wifi-qr" defaultEcLevel="Q" />
      </div>
    </div>
  );
}
