interface AvifEncoderModule {
  encode: (
    data: Uint8Array,
    width: number,
    height: number,
    options: Record<string, unknown>
  ) => Uint8Array | null;
}

interface AvifDecoderModule {
  decode: (buffer: ArrayBuffer, bitDepth: number) => ImageData | null;
}

let encPromise: Promise<AvifEncoderModule> | null = null;
let decPromise: Promise<AvifDecoderModule> | null = null;

async function getAvifEncoder(): Promise<AvifEncoderModule> {
  if (!encPromise) {
    encPromise = (async () => {
      const url = "/wasm/avif/avif_enc.js";
      const mod = await import(/* webpackIgnore: true */ url);
      const factory = mod.default as (opts: Record<string, unknown>) => Promise<AvifEncoderModule>;
      return factory({
        noInitialRun: true,
        locateFile: (path: string) => `/wasm/avif/${path}`,
      });
    })();
  }
  return encPromise;
}

async function getAvifDecoder(): Promise<AvifDecoderModule> {
  if (!decPromise) {
    decPromise = (async () => {
      const url = "/wasm/avif/avif_dec.js";
      const mod = await import(/* webpackIgnore: true */ url);
      const factory = mod.default as (opts: Record<string, unknown>) => Promise<AvifDecoderModule>;
      return factory({
        noInitialRun: true,
        locateFile: (path: string) => `/wasm/avif/${path}`,
      });
    })();
  }
  return decPromise;
}

export async function encodeAvifWasm(imageData: ImageData, quality: number): Promise<Blob> {
  const enc = await getAvifEncoder();
  const options = {
    quality: Math.max(1, Math.min(100, Math.round(quality))),
    qualityAlpha: -1,
    denoiseLevel: 0,
    tileColsLog2: 0,
    tileRowsLog2: 0,
    speed: 6,
    subsample: 1,
    chromaDeltaQ: false,
    sharpness: 0,
    tune: 0,
    enableSharpYUV: false,
    bitDepth: 8,
    lossless: false,
  };
  const output = enc.encode(
    new Uint8Array(imageData.data.buffer),
    imageData.width,
    imageData.height,
    options
  );
  if (!output) {
    throw new Error("WebAssembly AVIF encoding failed.");
  }
  const copy = new Uint8Array(output.byteLength);
  copy.set(output);
  return new Blob([copy.buffer], { type: "image/avif" });
}

export async function decodeAvifWasm(buffer: ArrayBuffer): Promise<ImageData> {
  const dec = await getAvifDecoder();
  const result = dec.decode(buffer, 8);
  if (!result) {
    throw new Error("WebAssembly AVIF decoding failed.");
  }
  return result;
}
