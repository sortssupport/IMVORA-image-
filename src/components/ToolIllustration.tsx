import type { ToolSlug } from "@/lib/tools";

interface ToolIllustrationProps {
  slug: ToolSlug;
}

export function ToolIllustration({ slug }: ToolIllustrationProps) {
  return (
    <div className="relative h-32 w-full overflow-hidden rounded-xl border border-[var(--border)] bg-slate-100 dark:bg-[#080B22] flex items-center justify-center p-2 transition-colors group-hover:border-[#7828F5]/60">
      <svg
        viewBox="0 0 240 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full max-w-[240px] transition-transform duration-300 group-hover:scale-[1.03]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`grad-${slug}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#12D9F5" />
            <stop offset="40%" stopColor="#2563EB" />
            <stop offset="75%" stopColor="#7828F5" />
            <stop offset="100%" stopColor="#E52BEA" />
          </linearGradient>
          <pattern
            id={`checker-${slug}`}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <rect width="5" height="5" fill="#182042" />
            <rect x="5" width="5" height="5" fill="#0D122B" />
            <rect y="5" width="5" height="5" fill="#0D122B" />
            <rect x="5" y="5" width="5" height="5" fill="#182042" />
          </pattern>
        </defs>

        {slug === "image-compressor" && (
          <g>
            {/* Large Original File */}
            <rect x="22" y="18" width="66" height="84" rx="8" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="30" y="26" width="50" height="36" rx="4" fill="#162147" />
            <path d="M32 58 L46 42 L56 52 L65 45 L78 58 Z" fill="#2563EB" opacity="0.85" />
            <circle cx="67" cy="36" r="4" fill="#12D9F5" />
            <rect x="30" y="70" width="50" height="22" rx="4" fill="#141A3A" />
            <text x="55" y="85" textAnchor="middle" fill="#AAB4D0" fontSize="10" fontWeight="700" fontFamily="sans-serif">
              2.4 MB
            </text>

            {/* Arrow */}
            <path d="M98 60 H134" stroke={`url(#grad-${slug})`} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M126 52 L136 60 L126 68" stroke="#E52BEA" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Smaller Compressed File */}
            <rect x="148" y="34" width="56" height="62" rx="8" fill="#0D122B" stroke={`url(#grad-${slug})`} strokeWidth="2.2" />
            <rect x="155" y="41" width="42" height="26" rx="3" fill="#162147" />
            <path d="M157 64 L167 52 L175 60 L182 54 L195 64 Z" fill="#12D9F5" opacity="0.9" />
            <rect x="155" y="72" width="42" height="17" rx="4" fill="#12D9F5" fillOpacity="0.18" />
            <text x="176" y="84" textAnchor="middle" fill="#12D9F5" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
              320 KB
            </text>
            {/* Squeeze arrows */}
            <path d="M176 16 V28 M171 23 L176 28 L181 23" stroke="#12D9F5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {slug === "image-resizer" && (
          <g>
            {/* Photo Box */}
            <rect x="52" y="24" width="124" height="72" rx="8" fill="#0D122B" stroke={`url(#grad-${slug})`} strokeWidth="2.5" />
            <rect x="62" y="34" width="104" height="52" rx="4" fill="#141C3D" />
            <path d="M68 82 L94 52 L114 70 L132 56 L160 82 Z" fill="#2563EB" opacity="0.85" />
            <circle cx="144" cy="46" r="6" fill="#12D9F5" />

            {/* Width Arrow (Top) */}
            <path d="M56 12 H172" stroke="#12D9F5" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M62 8 L54 12 L62 16 M166 8 L174 12 L166 16" stroke="#12D9F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="103" y="4" width="22" height="14" rx="4" fill="#080B22" />
            <text x="114" y="14" textAnchor="middle" fill="#12D9F5" fontSize="9" fontWeight="700" fontFamily="sans-serif">W</text>

            {/* Height Arrow (Right) */}
            <path d="M192 26 V94" stroke="#E52BEA" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M188 32 L192 24 L196 32 M188 88 L192 96 L196 88" stroke="#E52BEA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="183" y="52" width="18" height="16" rx="4" fill="#080B22" />
            <text x="192" y="63" textAnchor="middle" fill="#E52BEA" fontSize="9" fontWeight="700" fontFamily="sans-serif">H</text>
          </g>
        )}

        {slug === "image-cropper" && (
          <g>
            {/* Outer Photo (Dimmed) */}
            <rect x="44" y="14" width="152" height="92" rx="8" fill="#0D122B" stroke="#252B48" strokeWidth="1.5" opacity="0.65" />
            <path d="M52 96 L88 56 L118 82 L144 62 L188 96 Z" fill="#1E293B" opacity="0.7" />

            {/* Active Crop Box */}
            <rect x="68" y="24" width="104" height="72" fill="#162147" fillOpacity="0.85" stroke="#12D9F5" strokeWidth="2.2" />
            <path d="M72 90 L98 58 L120 78 L140 62 L168 90 Z" fill={`url(#grad-${slug})`} opacity="0.85" />
            <circle cx="152" cy="40" r="6" fill="#12D9F5" />

            {/* Rule of thirds */}
            <path d="M103 24 V96 M137 24 V96 M68 48 H172 M68 72 H172" stroke="#F8FAFC" strokeOpacity="0.25" strokeWidth="1" />

            {/* 4 Corner Handles */}
            <circle cx="68" cy="24" r="5" fill="#7828F5" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="172" cy="24" r="5" fill="#7828F5" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="68" cy="96" r="5" fill="#7828F5" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="172" cy="96" r="5" fill="#7828F5" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}

        {slug === "jpg-to-png" && (
          <g>
            {/* JPG File */}
            <rect x="26" y="22" width="68" height="76" rx="10" fill="#0D122B" stroke="#2563EB" strokeWidth="2" />
            <rect x="34" y="30" width="52" height="32" rx="4" fill="#162147" />
            <path d="M36 58 L48 44 L58 53 L68 46 L84 58 Z" fill="#2563EB" />
            <rect x="36" y="70" width="48" height="18" rx="5" fill="#2563EB" fillOpacity="0.25" />
            <text x="60" y="83" textAnchor="middle" fill="#12D9F5" fontSize="11" fontWeight="800" fontFamily="sans-serif">JPG</text>

            {/* Arrow */}
            <path d="M104 60 H134" stroke={`url(#grad-${slug})`} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M126 52 L136 60 L126 68" stroke="#E52BEA" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* PNG File */}
            <rect x="146" y="22" width="68" height="76" rx="10" fill="#0D122B" stroke="#E52BEA" strokeWidth="2" />
            <rect x="154" y="30" width="52" height="32" rx="4" fill={`url(#checker-${slug})`} />
            <path d="M156 58 L168 44 L178 53 L188 46 L204 58 Z" fill="#7828F5" />
            <rect x="156" y="70" width="48" height="18" rx="5" fill="#7828F5" fillOpacity="0.3" />
            <text x="180" y="83" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="800" fontFamily="sans-serif">PNG</text>
          </g>
        )}

        {slug === "png-to-jpg" && (
          <g>
            {/* PNG File */}
            <rect x="26" y="22" width="68" height="76" rx="10" fill="#0D122B" stroke="#7828F5" strokeWidth="2" />
            <rect x="34" y="30" width="52" height="32" rx="4" fill={`url(#checker-${slug})`} />
            <circle cx="60" cy="46" r="10" fill="#12D9F5" opacity="0.9" />
            <rect x="36" y="70" width="48" height="18" rx="5" fill="#7828F5" fillOpacity="0.3" />
            <text x="60" y="83" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="800" fontFamily="sans-serif">PNG</text>

            {/* Arrow */}
            <path d="M104 60 H134" stroke={`url(#grad-${slug})`} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M126 52 L136 60 L126 68" stroke="#E52BEA" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* JPG File */}
            <rect x="146" y="22" width="68" height="76" rx="10" fill="#0D122B" stroke="#12D9F5" strokeWidth="2" />
            <rect x="154" y="30" width="52" height="32" rx="4" fill="#F8FAFC" />
            <circle cx="180" cy="46" r="10" fill="#2563EB" />
            <rect x="156" y="70" width="48" height="18" rx="5" fill="#12D9F5" fillOpacity="0.2" />
            <text x="180" y="83" textAnchor="middle" fill="#12D9F5" fontSize="11" fontWeight="800" fontFamily="sans-serif">JPG</text>
          </g>
        )}

        {slug === "webp-converter" && (
          <g>
            {/* Multiple Source Formats */}
            <rect x="20" y="20" width="54" height="34" rx="7" fill="#0D122B" stroke="#2563EB" strokeWidth="2" />
            <text x="47" y="41" textAnchor="middle" fill="#AAB4D0" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">JPG</text>
            <rect x="20" y="64" width="54" height="34" rx="7" fill="#0D122B" stroke="#7828F5" strokeWidth="2" />
            <text x="47" y="85" textAnchor="middle" fill="#AAB4D0" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">PNG</text>

            {/* Converging Arrows */}
            <path d="M80 37 L116 60 M80 81 L116 60 H136" stroke={`url(#grad-${slug})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M128 52 L138 60 L128 68" stroke="#12D9F5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* WebP Target */}
            <rect x="148" y="28" width="72" height="64" rx="12" fill="#0D122B" stroke={`url(#grad-${slug})`} strokeWidth="2.5" />
            <text x="184" y="57" textAnchor="middle" fill="#12D9F5" fontSize="13" fontWeight="800" fontFamily="sans-serif">WEBP</text>
            <text x="184" y="74" textAnchor="middle" fill="#AAB4D0" fontSize="8.5" fontWeight="600" fontFamily="sans-serif">Fast Web</text>
          </g>
        )}

        {slug === "avif-converter" && (
          <g>
            {/* Source Photo */}
            <rect x="26" y="24" width="66" height="72" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="34" y="32" width="50" height="34" rx="4" fill="#162147" />
            <path d="M36 62 L48 46 L59 56 L68 48 L82 62 Z" fill="#2563EB" />
            <circle cx="71" cy="40" r="4" fill="#12D9F5" />
            <text x="59" y="84" textAnchor="middle" fill="#AAB4D0" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">IMAGE</text>

            {/* Arrow */}
            <path d="M102 60 H134" stroke={`url(#grad-${slug})`} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M126 52 L136 60 L126 68" stroke="#E52BEA" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* AVIF Badge */}
            <rect x="146" y="24" width="68" height="72" rx="12" fill="#0D122B" stroke={`url(#grad-${slug})`} strokeWidth="2.5" />
            <rect x="155" y="42" width="50" height="24" rx="6" fill={`url(#grad-${slug})`} fillOpacity="0.22" />
            <text x="180" y="59" textAnchor="middle" fill="#F8FAFC" fontSize="14" fontWeight="800" fontFamily="sans-serif">AVIF</text>
            <text x="180" y="82" textAnchor="middle" fill="#12D9F5" fontSize="8.5" fontWeight="600" fontFamily="sans-serif">Next-Gen</text>
          </g>
        )}

        {slug === "image-to-base64" && (
          <g>
            {/* Photo */}
            <rect x="24" y="26" width="66" height="68" rx="9" fill="#0D122B" stroke="#12D9F5" strokeWidth="2" />
            <rect x="32" y="34" width="50" height="36" rx="4" fill="#162147" />
            <path d="M34 66 L46 50 L56 60 L66 52 L80 66 Z" fill="#2563EB" />
            <circle cx="69" cy="43" r="4" fill="#12D9F5" />
            <text x="57" y="84" textAnchor="middle" fill="#AAB4D0" fontSize="8.5" fontWeight="700" fontFamily="sans-serif">PHOTO</text>

            {/* Arrow */}
            <path d="M98 60 H126" stroke={`url(#grad-${slug})`} strokeWidth="3" strokeLinecap="round" />
            <path d="M120 53 L128 60 L120 67" stroke="#E52BEA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Base64 Code Card */}
            <rect x="136" y="22" width="82" height="76" rx="9" fill="#0D122B" stroke="#7828F5" strokeWidth="2" />
            <text x="145" y="42" fill="#12D9F5" fontSize="9.5" fontWeight="700" fontFamily="monospace">data:img</text>
            <text x="145" y="57" fill="#AAB4D0" fontSize="9.5" fontFamily="monospace">aW12b3Jh</text>
            <text x="145" y="72" fill="#E52BEA" fontSize="9.5" fontFamily="monospace">9kZTY0==</text>
            <text x="145" y="87" fill="#AAB4D0" fontSize="8" fontFamily="monospace">&lt;/&gt; Base64</text>
          </g>
        )}

        {slug === "background-remover" && (
          <g>
            {/* Card Split: Original Left, Checkerboard Right */}
            <rect x="44" y="16" width="152" height="88" rx="10" fill="#0D122B" stroke={`url(#grad-${slug})`} strokeWidth="2.2" />
            {/* Left solid backdrop */}
            <path d="M45 26 C45 20.5 49.5 17 55 17 H120 V103 H55 C49.5 103 45 99.5 45 94 Z" fill="#2563EB" fillOpacity="0.35" />
            {/* Right transparent checkerboard */}
            <path d="M120 17 H185 C190.5 17 195 20.5 195 26 V94 C195 99.5 190.5 103 185 103 H120 Z" fill={`url(#checker-${slug})`} />

            {/* Subject Portrait Silhouette */}
            <circle cx="120" cy="46" r="14" fill="#F8FAFC" />
            <path d="M92 94 C92 76 104 66 120 66 C136 66 148 76 148 94 Z" fill="#F8FAFC" />

            {/* Divider */}
            <line x1="120" y1="16" x2="120" y2="104" stroke="#12D9F5" strokeWidth="2" strokeDasharray="4 3" />
          </g>
        )}

        {slug === "image-watermark" && (
          <g>
            {/* Layered Photo Frame */}
            <rect x="34" y="16" width="172" height="88" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="42" y="24" width="156" height="72" rx="6" fill="#080B22" />
            {/* Soft Sky & Hills */}
            <circle cx="168" cy="40" r="9" fill="#12D9F5" fillOpacity="0.85" />
            <path d="M44 94 C72 62, 100 66, 126 84 C144 68, 168 62, 196 94 Z" fill="#2563EB" fillOpacity="0.65" />
            <path d="M44 94 C84 74, 118 82, 196 94 Z" fill="#1E3A8A" fillOpacity="0.8" />

            {/* Semi-transparent Brand Corner Badge + Diagonal Stamp */}
            <g transform="rotate(-10 120 58)">
              <rect x="66" y="45" width="108" height="26" rx="6" fill="#03051C" fillOpacity="0.55" stroke={`url(#grad-${slug})`} strokeWidth="1.6" />
              <circle cx="80" cy="58" r="5" fill={`url(#grad-${slug})`} />
              <text x="128" y="62" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily="sans-serif" letterSpacing="0.8" opacity="0.92">
                BRAND ©
              </text>
            </g>
          </g>
        )}

        {slug === "passport-photo-maker" && (
          <g>
            {/* Back Print Sheet Preview */}
            <rect x="132" y="20" width="66" height="80" rx="6" fill="#0D122B" stroke="#252B48" strokeWidth="1.8" />
            <rect x="140" y="28" width="22" height="28" rx="2" fill="#E2E8F0" />
            <rect x="168" y="28" width="22" height="28" rx="2" fill="#E2E8F0" />
            <rect x="140" y="62" width="22" height="28" rx="2" fill="#E2E8F0" />
            <rect x="168" y="62" width="22" height="28" rx="2" fill="#E2E8F0" />
            <circle cx="151" cy="39" r="4" fill="#2563EB" />
            <circle cx="179" cy="39" r="4" fill="#2563EB" />
            <circle cx="151" cy="73" r="4" fill="#2563EB" />
            <circle cx="179" cy="73" r="4" fill="#2563EB" />

            {/* Main Framed Passport Photo */}
            <rect x="44" y="14" width="76" height="92" rx="7" fill="#F8FAFC" stroke={`url(#grad-${slug})`} strokeWidth="2.4" />
            {/* Realistic Portrait Bust */}
            <circle cx="82" cy="46" r="14" fill="#1E3A8A" />
            <path d="M56 96 C56 76 67 66 82 66 C97 66 108 76 108 96 Z" fill="#2563EB" />
            {/* Subtle Head Alignment Guide */}
            <ellipse cx="82" cy="48" rx="20" ry="26" stroke="#12D9F5" strokeWidth="1.4" strokeDasharray="3 3" />
            {/* Ruler Ticks */}
            <path d="M36 14 V106 M32 14 H36 M32 106 H36" stroke="#12D9F5" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {slug === "watermark-remover" && (
          <g>
            {/* Photo Frame */}
            <rect x="34" y="16" width="172" height="88" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="42" y="24" width="156" height="72" rx="6" fill="#080B22" />
            {/* Restored Landscape */}
            <circle cx="168" cy="40" r="8" fill="#12D9F5" fillOpacity="0.9" />
            <path d="M44 94 C72 64, 100 66, 128 84 C146 68, 170 62, 196 94 Z" fill="#2563EB" fillOpacity="0.7" />

            {/* Left Half: Unwanted Stamp */}
            <g opacity="0.78">
              <rect x="52" y="45" width="60" height="20" rx="4" fill="#F43F5E" fillOpacity="0.22" stroke="#F43F5E" strokeWidth="1.2" strokeDasharray="3 2" />
              <text x="82" y="59" textAnchor="middle" fill="#FDA4AF" fontSize="9" fontWeight="700" fontFamily="sans-serif">
                SAMPLE
              </text>
            </g>

            {/* Diagonal Clean Reveal Line + Eraser Wand */}
            <line x1="124" y1="24" x2="110" y2="96" stroke="#12D9F5" strokeWidth="2" />
            <circle cx="117" cy="60" r="8" fill={`url(#grad-${slug})`} stroke="#FFFFFF" strokeWidth="2" />
            <path d="M123 54 L142 35" stroke="#E52BEA" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="148" cy="32" r="2" fill="#12D9F5" />
            <circle cx="155" cy="40" r="1.5" fill="#E52BEA" />
          </g>
        )}

        {slug === "qr-code-generator" && (
          <g>
            <rect x="24" y="10" width="100" height="100" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="54" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="72" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="102" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="80" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="88" width="8" height="8" fill="#12D9F5" />
            <path d="M140 60 H168" stroke="#7828F5" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 4" />
            <rect x="174" y="28" width="44" height="64" rx="8" fill="#0D122B" stroke="#7828F5" strokeWidth="2" />
            <text x="196" y="56" textAnchor="middle" fill="#12D9F5" fontSize="9" fontWeight="700" fontFamily="sans-serif">PNG</text>
            <text x="196" y="72" textAnchor="middle" fill="#E52BEA" fontSize="9" fontWeight="700" fontFamily="sans-serif">SVG</text>
          </g>
        )}

        {slug === "wifi-qr-generator" && (
          <g>
            <rect x="24" y="10" width="100" height="100" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="54" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="72" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="102" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="80" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="88" width="8" height="8" fill="#12D9F5" />
            <g transform="translate(180 72)">
              <path d="M-34 -14 A48 48 0 0 1 34 -14" stroke="#12D9F5" strokeWidth="5" strokeLinecap="round" fill="none" />
              <path d="M-22 -2 A31 31 0 0 1 22 -2" stroke="#2563EB" strokeWidth="5" strokeLinecap="round" fill="none" />
              <path d="M-10 10 A14 14 0 0 1 10 10" stroke="#7828F5" strokeWidth="5" strokeLinecap="round" fill="none" />
              <circle cx="0" cy="22" r="5" fill="#E52BEA" />
            </g>
          </g>
        )}

        {slug === "whatsapp-qr-generator" && (
          <g>
            <rect x="24" y="10" width="100" height="100" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="54" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="72" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="102" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="80" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="88" width="8" height="8" fill="#12D9F5" />
            <circle cx="182" cy="58" r="32" fill="#10B981" fillOpacity="0.18" stroke="#10B981" strokeWidth="3" />
            <path d="M160 86 L166 70" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
            <rect x="166" y="46" width="32" height="8" rx="4" fill="#34D399" />
            <rect x="166" y="60" width="22" height="8" rx="4" fill="#34D399" fillOpacity="0.6" />
          </g>
        )}

        {slug === "business-qr-generator" && (
          <g>
            <rect x="24" y="10" width="100" height="100" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="54" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="72" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="102" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="80" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="150" y="34" width="66" height="62" rx="4" fill="#0D122B" stroke="#7828F5" strokeWidth="2" />
            <path d="M144 38 L183 18 L222 38" stroke="#12D9F5" strokeWidth="3" strokeLinejoin="round" fill="none" />
            <rect x="160" y="46" width="12" height="12" rx="2" fill="#2563EB" />
            <rect x="178" y="46" width="12" height="12" rx="2" fill="#2563EB" />
            <rect x="196" y="46" width="12" height="12" rx="2" fill="#2563EB" />
            <rect x="176" y="70" width="16" height="26" rx="2" fill="#E52BEA" fillOpacity="0.8" />
          </g>
        )}

        {slug === "vcard-qr-generator" && (
          <g>
            <rect x="24" y="10" width="100" height="100" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <rect x="54" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="16" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="32" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="40" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="48" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="56" width="8" height="8" fill="#12D9F5" />
            <rect x="38" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="62" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="64" width="8" height="8" fill="#12D9F5" />
            <rect x="46" y="72" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="80" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="86" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="102" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="110" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="54" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="70" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="78" y="96" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="94" y="16" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="102" y="24" width="8" height="8" fill="#12D9F5" />
            <rect x="30" y="80" width="24" height="24" rx="2" fill="none" stroke="#12D9F5" strokeWidth="2.5" />
            <rect x="38" y="88" width="8" height="8" fill="#12D9F5" />
            <rect x="140" y="28" width="82" height="64" rx="8" fill="#0D122B" stroke="#7828F5" strokeWidth="2" />
            <circle cx="162" cy="52" r="10" fill={`url(#grad-${slug})`} />
            <path d="M148 80 Q162 64 176 80" fill="#2563EB" />
            <rect x="182" y="44" width="30" height="6" rx="3" fill="#12D9F5" />
            <rect x="182" y="56" width="24" height="5" rx="2.5" fill="#AAB4D0" fillOpacity="0.6" />
            <rect x="182" y="66" width="28" height="5" rx="2.5" fill="#AAB4D0" fillOpacity="0.6" />
          </g>
        )}

        {slug === "barcode-generator" && (
          <g>
            <rect x="30" y="18" width="180" height="84" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            {[0,4,7,13,16,22,25,28,34,40,43,49,52,58,61,67,73,76,82,85,91,97,100,106,112,115,121,127,130,136].map((x, i) => (
              <rect key={x} x={48 + x} y="30" width={i % 3 === 0 ? 3 : 1.6} height="48" fill={i % 2 ? "#12D9F5" : "#7828F5"} />
            ))}
            <text x="120" y="92" textAnchor="middle" fill="#AAB4D0" fontSize="9" fontFamily="monospace" letterSpacing="2">5 901234 123457</text>
          </g>
        )}

        {slug === "password-generator" && (
          <g>
            <rect x="34" y="36" width="172" height="48" rx="12" fill="#0D122B" stroke="#7828F5" strokeWidth="2" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
              <circle key={i} cx={58 + i * 14} cy="60" r="4.5" fill={i % 3 === 0 ? "#E52BEA" : i % 3 === 1 ? "#12D9F5" : "#7828F5"} />
            ))}
            <rect x="196" y="48" width="2" height="24" fill="#12D9F5" />
            <path d="M120 14 L138 20 V32 C138 40 120 46 120 46 C120 46 102 40 102 32 V20 Z" fill="#10B981" fillOpacity="0.2" stroke="#10B981" strokeWidth="2" transform="translate(0 -6) scale(1)" />
            <rect x="34" y="94" width="172" height="6" rx="3" fill="#252B48" />
            <rect x="34" y="94" width="140" height="6" rx="3" fill="#10B981" />
          </g>
        )}

        {slug === "random-number-generator" && (
          <g>
            <g transform="rotate(-12 80 60)">
              <rect x="44" y="26" width="68" height="68" rx="14" fill="#0D122B" stroke="#7828F5" strokeWidth="2.5" />
              <circle cx="62" cy="44" r="6" fill="#12D9F5" /><circle cx="94" cy="44" r="6" fill="#12D9F5" />
              <circle cx="78" cy="60" r="6" fill="#E52BEA" />
              <circle cx="62" cy="76" r="6" fill="#12D9F5" /><circle cx="94" cy="76" r="6" fill="#12D9F5" />
            </g>
            <text x="176" y="72" textAnchor="middle" fontSize="40" fontWeight="800" fontFamily="sans-serif" fill={`url(#grad-${slug})`}>42</text>
            <text x="150" y="30" fill="#AAB4D0" fontSize="11" fontFamily="monospace">7</text>
            <text x="206" y="98" fill="#AAB4D0" fontSize="11" fontFamily="monospace">19</text>
          </g>
        )}

        {slug === "random-name-picker" && (
          <g>
            <rect x="28" y="16" width="90" height="88" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            {["Asha", "Rahul", "Priya", "Chen", "Sara"].map((n, i) => (
              <text key={n} x="42" y={34 + i * 16} fill={i === 2 ? "#12D9F5" : "#AAB4D0"} fontSize="10" fontWeight={i === 2 ? 700 : 400} fontFamily="sans-serif">{n}</text>
            ))}
            <path d="M126 60 H150" stroke="#7828F5" strokeWidth="3" strokeLinecap="round" />
            <path d="M146 54 L152 60 L146 66" stroke="#7828F5" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M172 34 H204 V50 C204 62 196 70 188 70 C180 70 172 62 172 50 Z" fill="#F59E0B" fillOpacity="0.25" stroke="#F59E0B" strokeWidth="2.5" />
            <rect x="184" y="70" width="8" height="12" fill="#F59E0B" />
            <rect x="176" y="82" width="24" height="6" rx="2" fill="#F59E0B" />
            <text x="188" y="104" textAnchor="middle" fill="#12D9F5" fontSize="10" fontWeight="700" fontFamily="sans-serif">Priya</text>
          </g>
        )}

        {slug === "lorem-ipsum-generator" && (
          <g>
            <rect x="40" y="14" width="160" height="92" rx="10" fill="#0D122B" stroke="#252B48" strokeWidth="2" />
            <text x="56" y="38" fill="#F8FAFC" fontSize="13" fontWeight="700" fontFamily="serif" fontStyle="italic">Lorem ipsum</text>
            {[52, 64, 76, 88].map((y, i) => (
              <rect key={y} x="56" y={y} width={[128, 112, 124, 74][i]} height="5" rx="2.5" fill={i === 3 ? "#7828F5" : "#AAB4D0"} fillOpacity={i === 3 ? 0.9 : 0.45} />
            ))}
            <rect x="134" y="86" width="2" height="10" fill="#12D9F5" />
          </g>
        )}
      </svg>
    </div>
  );
}

