"use client";

import dynamic from "next/dynamic";
import type { ToolSlug } from "@/lib/tools";

function ToolSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 animate-pulse space-y-4">
      <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-zinc-800" />
      <div className="h-44 w-full rounded-xl bg-slate-100 dark:bg-zinc-800/60" />
    </div>
  );
}

const ImageCompressorTool = dynamic(
  () => import("./ImageCompressorTool").then((m) => m.ImageCompressorTool),
  { loading: () => <ToolSkeleton /> }
);
const ImageResizerTool = dynamic(
  () => import("./ImageResizerTool").then((m) => m.ImageResizerTool),
  { loading: () => <ToolSkeleton /> }
);
const ImageCropperTool = dynamic(
  () => import("./ImageCropperTool").then((m) => m.ImageCropperTool),
  { loading: () => <ToolSkeleton /> }
);
const JpgToPngTool = dynamic(
  () => import("./JpgToPngTool").then((m) => m.JpgToPngTool),
  { loading: () => <ToolSkeleton /> }
);
const PngToJpgTool = dynamic(
  () => import("./PngToJpgTool").then((m) => m.PngToJpgTool),
  { loading: () => <ToolSkeleton /> }
);
const WebpConverterTool = dynamic(
  () => import("./WebpConverterTool").then((m) => m.WebpConverterTool),
  { loading: () => <ToolSkeleton /> }
);
const AvifConverterTool = dynamic(
  () => import("./AvifConverterTool").then((m) => m.AvifConverterTool),
  { loading: () => <ToolSkeleton /> }
);
const ImageToBase64Tool = dynamic(
  () => import("./ImageToBase64Tool").then((m) => m.ImageToBase64Tool),
  { loading: () => <ToolSkeleton /> }
);
const BackgroundRemoverTool = dynamic(
  () => import("./BackgroundRemoverTool").then((m) => m.BackgroundRemoverTool),
  { loading: () => <ToolSkeleton /> }
);
const ImageWatermarkTool = dynamic(
  () => import("./ImageWatermarkTool").then((m) => m.ImageWatermarkTool),
  { loading: () => <ToolSkeleton /> }
);
const PassportPhotoMakerTool = dynamic(
  () => import("./PassportPhotoMakerTool").then((m) => m.PassportPhotoMakerTool),
  { loading: () => <ToolSkeleton /> }
);
const WatermarkRemoverTool = dynamic(
  () => import("./WatermarkRemoverTool").then((m) => m.WatermarkRemoverTool),
  { loading: () => <ToolSkeleton /> }
);

const QrCodeGeneratorTool = dynamic(
  () => import("./generators/QrCodeGeneratorTool").then((m) => m.QrCodeGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const WifiQrGeneratorTool = dynamic(
  () => import("./generators/WifiQrGeneratorTool").then((m) => m.WifiQrGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const WhatsAppQrGeneratorTool = dynamic(
  () => import("./generators/WhatsAppQrGeneratorTool").then((m) => m.WhatsAppQrGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const BusinessQrGeneratorTool = dynamic(
  () => import("./generators/BusinessQrGeneratorTool").then((m) => m.BusinessQrGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const VCardQrGeneratorTool = dynamic(
  () => import("./generators/VCardQrGeneratorTool").then((m) => m.VCardQrGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const BarcodeGeneratorTool = dynamic(
  () => import("./generators/BarcodeGeneratorTool").then((m) => m.BarcodeGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const PasswordGeneratorTool = dynamic(
  () => import("./generators/PasswordGeneratorTool").then((m) => m.PasswordGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const RandomNumberGeneratorTool = dynamic(
  () => import("./generators/RandomNumberGeneratorTool").then((m) => m.RandomNumberGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);
const RandomNamePickerTool = dynamic(
  () => import("./generators/RandomNamePickerTool").then((m) => m.RandomNamePickerTool),
  { loading: () => <ToolSkeleton /> }
);
const LoremIpsumGeneratorTool = dynamic(
  () => import("./generators/LoremIpsumGeneratorTool").then((m) => m.LoremIpsumGeneratorTool),
  { loading: () => <ToolSkeleton /> }
);

export function ToolWorkspace({
  slug,
  initialTargetKb,
}: {
  slug: ToolSlug;
  /** Only used by the image compressor: preselected target size in KB. */
  initialTargetKb?: number;
}) {
  switch (slug) {
    case "image-compressor":
      return <ImageCompressorTool initialTargetKb={initialTargetKb} />;
    case "image-resizer":
      return <ImageResizerTool />;
    case "image-cropper":
      return <ImageCropperTool />;
    case "jpg-to-png":
      return <JpgToPngTool />;
    case "png-to-jpg":
      return <PngToJpgTool />;
    case "webp-converter":
      return <WebpConverterTool />;
    case "avif-converter":
      return <AvifConverterTool />;
    case "image-to-base64":
      return <ImageToBase64Tool />;
    case "background-remover":
      return <BackgroundRemoverTool />;
    case "image-watermark":
      return <ImageWatermarkTool />;
    case "passport-photo-maker":
      return <PassportPhotoMakerTool />;
    case "watermark-remover":
      return <WatermarkRemoverTool />;
    case "qr-code-generator":
      return <QrCodeGeneratorTool />;
    case "wifi-qr-generator":
      return <WifiQrGeneratorTool />;
    case "whatsapp-qr-generator":
      return <WhatsAppQrGeneratorTool />;
    case "business-qr-generator":
      return <BusinessQrGeneratorTool />;
    case "vcard-qr-generator":
      return <VCardQrGeneratorTool />;
    case "barcode-generator":
      return <BarcodeGeneratorTool />;
    case "password-generator":
      return <PasswordGeneratorTool />;
    case "random-number-generator":
      return <RandomNumberGeneratorTool />;
    case "random-name-picker":
      return <RandomNamePickerTool />;
    case "lorem-ipsum-generator":
      return <LoremIpsumGeneratorTool />;
    default:
      return null;
  }
}
