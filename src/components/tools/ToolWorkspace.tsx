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
    default:
      return null;
  }
}
