"use client";

import dynamic from "next/dynamic";
import type { ToolSlug } from "@/lib/tools";

/*
 * No `loading` option on purpose. With one, next/dynamic wraps the tool in <Suspense>: the HTML
 * then shows a short placeholder first and swaps in the much taller tool afterwards, pushing the
 * content below it down (layout shift). Without it the tool is prerendered in its final place,
 * and each page still downloads only its own tool's code.
 */
const ImageCompressorTool = dynamic(() =>
  import("./ImageCompressorTool").then((m) => m.ImageCompressorTool)
);
const ImageResizerTool = dynamic(() =>
  import("./ImageResizerTool").then((m) => m.ImageResizerTool)
);
const ImageCropperTool = dynamic(() =>
  import("./ImageCropperTool").then((m) => m.ImageCropperTool)
);
const JpgToPngTool = dynamic(() =>
  import("./JpgToPngTool").then((m) => m.JpgToPngTool)
);
const PngToJpgTool = dynamic(() =>
  import("./PngToJpgTool").then((m) => m.PngToJpgTool)
);
const WebpConverterTool = dynamic(() =>
  import("./WebpConverterTool").then((m) => m.WebpConverterTool)
);
const AvifConverterTool = dynamic(() =>
  import("./AvifConverterTool").then((m) => m.AvifConverterTool)
);
const ImageToBase64Tool = dynamic(() =>
  import("./ImageToBase64Tool").then((m) => m.ImageToBase64Tool)
);
const BackgroundRemoverTool = dynamic(() =>
  import("./BackgroundRemoverTool").then((m) => m.BackgroundRemoverTool)
);
const ImageWatermarkTool = dynamic(() =>
  import("./ImageWatermarkTool").then((m) => m.ImageWatermarkTool)
);
const PassportPhotoMakerTool = dynamic(() =>
  import("./PassportPhotoMakerTool").then((m) => m.PassportPhotoMakerTool)
);
const WatermarkRemoverTool = dynamic(() =>
  import("./WatermarkRemoverTool").then((m) => m.WatermarkRemoverTool)
);

const QrCodeGeneratorTool = dynamic(() =>
  import("./generators/QrCodeGeneratorTool").then((m) => m.QrCodeGeneratorTool)
);
const WifiQrGeneratorTool = dynamic(() =>
  import("./generators/WifiQrGeneratorTool").then((m) => m.WifiQrGeneratorTool)
);
const WhatsAppQrGeneratorTool = dynamic(() =>
  import("./generators/WhatsAppQrGeneratorTool").then((m) => m.WhatsAppQrGeneratorTool)
);
const BusinessQrGeneratorTool = dynamic(() =>
  import("./generators/BusinessQrGeneratorTool").then((m) => m.BusinessQrGeneratorTool)
);
const VCardQrGeneratorTool = dynamic(() =>
  import("./generators/VCardQrGeneratorTool").then((m) => m.VCardQrGeneratorTool)
);
const BarcodeGeneratorTool = dynamic(() =>
  import("./generators/BarcodeGeneratorTool").then((m) => m.BarcodeGeneratorTool)
);
const PasswordGeneratorTool = dynamic(() =>
  import("./generators/PasswordGeneratorTool").then((m) => m.PasswordGeneratorTool)
);
const RandomNumberGeneratorTool = dynamic(() =>
  import("./generators/RandomNumberGeneratorTool").then((m) => m.RandomNumberGeneratorTool)
);
const RandomNamePickerTool = dynamic(() =>
  import("./generators/RandomNamePickerTool").then((m) => m.RandomNamePickerTool)
);
const LoremIpsumGeneratorTool = dynamic(() =>
  import("./generators/LoremIpsumGeneratorTool").then((m) => m.LoremIpsumGeneratorTool)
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
