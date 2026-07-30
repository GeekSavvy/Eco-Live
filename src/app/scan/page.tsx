"use client";

import {
  useCallback,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { BrowserMultiFormatReader } from "@zxing/browser";
import { Toaster, toast } from "sonner";

import { CaptureOverlay } from "@/components/CaptureOverlay";
import { CategoryPicker } from "@/components/CategoryPicker";
import { FootprintCard } from "@/components/FootprintCard";
import { Scanner } from "@/components/Scanner";

import type { Footprint } from "@/data/footprints";

import {
  ProductLookupError,
  resolveByBarcode,
  type ResolvedItem,
} from "@/lib/open-food-facts";

type ScanHit = {
  barcode: string;
  name: string;
  brand?: string;
  image?: string;
  fp: Footprint;
  weightG?: number;
  ecoGrade?: ResolvedItem["ecoGrade"];
  liveCo2PerKg?: number;
  packaging?: string;
  source: ResolvedItem["source"];
};

const SUPPORTED_BARCODE_LENGTHS = [8, 12, 13, 14];

export default function ScanPage() {
  const [result, setResult] = useState<ScanHit | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);

  const [
    productWithoutCategory,
    setProductWithoutCategory,
  ] = useState<ResolvedItem | null>(null);

  const [barcodeInput, setBarcodeInput] = useState("");
  const [lookupRunning, setLookupRunning] = useState(false);

  const lastLookupRef = useRef<{
    barcode: string;
    timestamp: number;
  } | null>(null);

  const lookupSequenceRef = useRef(0);

  function getVideoElement(): HTMLVideoElement | null {
    if (typeof document === "undefined") {
      return null;
    }

    return document.getElementById(
      "video"
    ) as HTMLVideoElement | null;
  }

  function resetScanner() {
    lookupSequenceRef.current += 1;

    setResult(null);
    setPickerOpen(false);
    setCaptureOpen(false);
    setProductWithoutCategory(null);
    setBarcodeInput("");
    setLookupRunning(false);

    lastLookupRef.current = null;

    toast.dismiss("barcode-lookup");
  }

  const handleBarcode = useCallback(
    async (rawBarcode: string) => {
      const barcode = normalizeBarcode(rawBarcode);

      if (!barcode) {
        return;
      }

      if (!isSupportedBarcode(barcode)) {
        toast.error(
          `Unsupported barcode: ${barcode}. Expected 8, 12, 13 or 14 digits.`,
          {
            id: "barcode-lookup",
            duration: 7000,
          }
        );

        return;
      }

      const now = Date.now();
      const previousLookup = lastLookupRef.current;

      /*
       * ZXing can return the same barcode many times while
       * the barcode remains visible in the camera.
       */
      if (
        previousLookup &&
        previousLookup.barcode === barcode &&
        now - previousLookup.timestamp < 5000
      ) {
        return;
      }

      lastLookupRef.current = {
        barcode,
        timestamp: now,
      };

      const requestSequence = ++lookupSequenceRef.current;

      setLookupRunning(true);
      setBarcodeInput(barcode);

      toast.loading(
        `Barcode ${barcode} detected. Looking up product...`,
        {
          id: "barcode-lookup",
        }
      );

      try {
        const product = await resolveByBarcode(barcode);

        if (
          requestSequence !== lookupSequenceRef.current
        ) {
          return;
        }

        /*
         * The barcode identified a product, but the product
         * could not be matched to a local footprint category.
         */
        if (!product.categoryFp) {
          setProductWithoutCategory(product);
          setPickerOpen(true);

          toast.warning(
            `${product.name} was identified from its barcode, but its footprint category must be selected.`,
            {
              id: "barcode-lookup",
              duration: 8000,
            }
          );

          return;
        }

        setResult({
          barcode: product.barcode,
          name: product.name,
          brand: product.brand,
          image: product.image,
          fp: product.categoryFp,
          weightG: product.weightG,
          ecoGrade: product.ecoGrade,
          liveCo2PerKg: product.liveCo2PerKg,
          packaging: product.packaging,
          source: product.source,
        });

        setPickerOpen(false);
        setProductWithoutCategory(null);

        toast.success(
          `${product.name} identified from barcode`,
          {
            id: "barcode-lookup",
          }
        );
      } catch (error) {
        if (
          requestSequence !== lookupSequenceRef.current
        ) {
          return;
        }

        handleLookupError(error, barcode);

        /*
         * Allow the same barcode to be scanned again after
         * an unsuccessful lookup.
         */
        lastLookupRef.current = null;
      } finally {
        if (
          requestSequence === lookupSequenceRef.current
        ) {
          setLookupRunning(false);
        }
      }
    },
    []
  );

  async function handleCapturedPhoto(blob: Blob) {
    setCaptureOpen(false);

    toast.loading(
      "Searching for a barcode in the captured image...",
      {
        id: "barcode-lookup",
      }
    );

    const imageUrl = URL.createObjectURL(blob);

    try {
      const originalImage = await loadImage(imageUrl);

      const detectedBarcode =
        await detectBarcodeFromImage(originalImage);

      if (
        !detectedBarcode ||
        !isSupportedBarcode(detectedBarcode)
      ) {
        throw new Error(
          "No supported barcode was detected."
        );
      }

      toast.success(
        `Barcode ${detectedBarcode} found in photo`,
        {
          id: "barcode-lookup",
        }
      );

      /*
       * Permit a new lookup even if the live scanner recently
       * detected the same barcode.
       */
      lastLookupRef.current = null;

      await handleBarcode(detectedBarcode);
    } catch (error) {
      console.warn(
        "No barcode found in captured photo:",
        error
      );

      toast.error(
        "No readable barcode was found. Laptop webcams often cannot focus closely. Move the barcode farther away, use bright light, avoid glare, or type the number below the barcode manually.",
        {
          id: "barcode-lookup",
          duration: 10000,
        }
      );
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  }

  function handleCategoryPick(
    _key: string,
    footprint: Footprint
  ) {
    const product = productWithoutCategory;

    /*
     * A barcode product was identified, but its footprint
     * category required manual matching.
     */
    if (product) {
      setResult({
        barcode: product.barcode,
        name: product.name,
        brand: product.brand,
        image: product.image,
        fp: footprint,
        weightG: product.weightG,
        ecoGrade: product.ecoGrade,
        liveCo2PerKg: product.liveCo2PerKg,
        packaging: product.packaging,
        source: product.source,
      });

      toast.success(
        `${product.name} matched to ${footprint.label}`,
        {
          id: "barcode-lookup",
        }
      );
    } else {
      /*
       * The user opened the manual category picker without
       * identifying a product from a barcode.
       */
      setResult({
        barcode: "manual",
        name: footprint.label,
        fp: footprint,
        source: "poore-2018",
      });

      toast.success(
        `${footprint.label} selected`,
        {
          id: "barcode-lookup",
        }
      );
    }

    setPickerOpen(false);
    setProductWithoutCategory(null);
  }

  function submitBarcodeManually(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const barcode = normalizeBarcode(barcodeInput);

    if (!isSupportedBarcode(barcode)) {
      toast.error(
        "Enter an 8, 12, 13 or 14-digit barcode.",
        {
          id: "barcode-lookup",
        }
      );

      return;
    }

    lastLookupRef.current = null;

    void handleBarcode(barcode);
  }

  function openCaptureOverlay() {
    const video = getVideoElement();

    if (!video) {
      toast.error(
        "The camera video element is not available.",
        {
          id: "barcode-lookup",
        }
      );

      return;
    }

    if (!video.srcObject || video.readyState < 2) {
      toast.error(
        "The camera is not ready yet. Wait a moment and try again.",
        {
          id: "barcode-lookup",
        }
      );

      return;
    }

    setCaptureOpen(true);
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-black text-white">
      <Toaster
        richColors
        position="top-center"
      />

      <Scanner
        onScan={handleBarcode}
        paused={
          Boolean(result) ||
          pickerOpen ||
          lookupRunning
        }
      />

      <div className="absolute bottom-5 left-4 right-4 z-40 space-y-3">
        <form
          onSubmit={submitBarcodeManually}
          className="flex gap-2 rounded-2xl bg-black/75 p-2 backdrop-blur"
        >
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={barcodeInput}
            onChange={(event) => {
              setBarcodeInput(
                normalizeBarcode(event.target.value)
              );
            }}
            placeholder="Enter barcode to test"
            className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-emerald-400"
          />

          <button
            type="submit"
            disabled={
              lookupRunning ||
              Boolean(result)
            }
            className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {lookupRunning
              ? "Searching..."
              : "Look up"}
          </button>
        </form>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={openCaptureOverlay}
            disabled={
              lookupRunning ||
              Boolean(result) ||
              pickerOpen
            }
            className="flex-1 rounded-2xl bg-emerald-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            📷 Scan barcode photo
          </button>

          <button
            type="button"
            onClick={() => {
              setProductWithoutCategory(null);
              setPickerOpen(true);
            }}
            disabled={
              lookupRunning ||
              Boolean(result) ||
              captureOpen
            }
            className="flex-1 rounded-2xl bg-zinc-800 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            🥗 Manual category
          </button>
        </div>
      </div>

      {pickerOpen && (
        <CategoryPicker
          onPick={handleCategoryPick}
          onClose={() => {
            setPickerOpen(false);
            setProductWithoutCategory(null);
          }}
          previewImage={
            productWithoutCategory?.image
          }
        />
      )}

      <CaptureOverlay
        open={captureOpen}
        videoEl={getVideoElement()}
        onCapture={(blob) => {
          void handleCapturedPhoto(blob);
        }}
        onClose={() => {
          setCaptureOpen(false);
        }}
      />

      {result && (
        <FootprintCard
          item={result}
          onScanNext={resetScanner}
          onClose={resetScanner}
        />
      )}
    </main>
  );
}

function normalizeBarcode(value: string): string {
  return value.replace(/\D/g, "").trim();
}

function isSupportedBarcode(
  barcode: string
): boolean {
  return SUPPORTED_BARCODE_LENGTHS.includes(
    barcode.length
  );
}

function handleLookupError(
  error: unknown,
  barcode: string
) {
  if (error instanceof ProductLookupError) {
    if (error.code === "NOT_FOUND") {
      toast.error(
        `Barcode ${barcode} was read correctly, but this product is not available in Open Food Facts.`,
        {
          id: "barcode-lookup",
          duration: 9000,
        }
      );

      return;
    }

    if (error.code === "INVALID_BARCODE") {
      toast.error(
        `The detected number ${barcode} is not a supported grocery barcode.`,
        {
          id: "barcode-lookup",
          duration: 8000,
        }
      );

      return;
    }

    toast.error(error.message, {
      id: "barcode-lookup",
      duration: 8000,
    });

    return;
  }

  console.error(
    "Unexpected barcode lookup error:",
    error
  );

  toast.error(
    "The barcode was detected, but the product lookup failed.",
    {
      id: "barcode-lookup",
      duration: 8000,
    }
  );
}

async function detectBarcodeFromImage(
  originalImage: HTMLImageElement
): Promise<string | null> {
  const barcodeReader =
    new BrowserMultiFormatReader();

  /*
   * Attempt 1:
   * Decode the original captured frame.
   */
  const originalBarcode =
    await tryDecodeBarcode(
      barcodeReader,
      originalImage
    );

  if (originalBarcode) {
    return originalBarcode;
  }

  /*
   * Attempt 2:
   * Enlarge and increase contrast.
   */
  const contrastImage =
    await createEnhancedBarcodeImage(
      originalImage,
      1.5,
      "contrast"
    );

  const contrastBarcode =
    await tryDecodeBarcode(
      barcodeReader,
      contrastImage
    );

  if (contrastBarcode) {
    return contrastBarcode;
  }

  /*
   * Attempt 3:
   * Enlarge and convert to grayscale.
   */
  const grayscaleImage =
    await createEnhancedBarcodeImage(
      originalImage,
      2,
      "grayscale"
    );

  const grayscaleBarcode =
    await tryDecodeBarcode(
      barcodeReader,
      grayscaleImage
    );

  if (grayscaleBarcode) {
    return grayscaleBarcode;
  }

  /*
   * Attempt 4:
   * Convert the image to pure black and white.
   */
  const thresholdImage =
    await createEnhancedBarcodeImage(
      originalImage,
      2,
      "threshold"
    );

  const thresholdBarcode =
    await tryDecodeBarcode(
      barcodeReader,
      thresholdImage
    );

  return thresholdBarcode;
}

async function tryDecodeBarcode(
  reader: BrowserMultiFormatReader,
  image: HTMLImageElement
): Promise<string | null> {
  try {
    const result =
      await reader.decodeFromImageElement(image);

    const barcode = normalizeBarcode(
      result.getText()
    );

    return isSupportedBarcode(barcode)
      ? barcode
      : null;
  } catch {
    return null;
  }
}

type EnhancementMode =
  | "contrast"
  | "grayscale"
  | "threshold";

async function createEnhancedBarcodeImage(
  sourceImage: HTMLImageElement,
  scale: number,
  mode: EnhancementMode
): Promise<HTMLImageElement> {
  if (typeof document === "undefined") {
    throw new Error(
      "Image enhancement requires a browser."
    );
  }

  const sourceWidth =
    sourceImage.naturalWidth ||
    sourceImage.width;

  const sourceHeight =
    sourceImage.naturalHeight ||
    sourceImage.height;

  if (
    sourceWidth <= 0 ||
    sourceHeight <= 0
  ) {
    throw new Error(
      "The captured image has invalid dimensions."
    );
  }

  const canvas =
    document.createElement("canvas");

  canvas.width = Math.max(
    1,
    Math.round(sourceWidth * scale)
  );

  canvas.height = Math.max(
    1,
    Math.round(sourceHeight * scale)
  );

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!context) {
    throw new Error(
      "Canvas image processing is unavailable."
    );
  }

  /*
   * Disabling smoothing helps preserve barcode line edges
   * when the image is enlarged.
   */
  context.imageSmoothingEnabled = false;

  context.drawImage(
    sourceImage,
    0,
    0,
    canvas.width,
    canvas.height
  );

  const imageData =
    context.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

  const pixels = imageData.data;

  for (
    let index = 0;
    index < pixels.length;
    index += 4
  ) {
    const red = pixels[index];
    const green = pixels[index + 1];
    const blue = pixels[index + 2];

    const brightness =
      red * 0.299 +
      green * 0.587 +
      blue * 0.114;

    if (mode === "grayscale") {
      const gray = Math.round(brightness);

      pixels[index] = gray;
      pixels[index + 1] = gray;
      pixels[index + 2] = gray;

      continue;
    }

    if (mode === "threshold") {
      const threshold =
        brightness > 145
          ? 255
          : 0;

      pixels[index] = threshold;
      pixels[index + 1] = threshold;
      pixels[index + 2] = threshold;

      continue;
    }

    const contrast = 1.7;

    pixels[index] = clampPixel(
      contrast * (red - 128) + 128
    );

    pixels[index + 1] = clampPixel(
      contrast * (green - 128) + 128
    );

    pixels[index + 2] = clampPixel(
      contrast * (blue - 128) + 128
    );
  }

  context.putImageData(
    imageData,
    0,
    0
  );

  const enhancedImageUrl =
    canvas.toDataURL("image/png");

  return loadImage(enhancedImageUrl);
}

function clampPixel(value: number): number {
  return Math.max(
    0,
    Math.min(255, Math.round(value))
  );
}

function loadImage(
  source: string
): Promise<HTMLImageElement> {
  return new Promise(
    (resolve, reject) => {
      const image = new Image();

      image.onload = () => {
        resolve(image);
      };

      image.onerror = () => {
        reject(
          new Error(
            "The captured image could not be loaded."
          )
        );
      };

      image.src = source;
    }
  );
}