"use client";

import { useEffect, useRef, useState } from "react";
import {
  BrowserMultiFormatReader,
  type IScannerControls,
} from "@zxing/browser";

type ScannerProps = {
  onScan: (barcode: string) => void;
  paused?: boolean;
};

function cleanBarcode(value: string): string {
  return value.replace(/\D/g, "").trim();
}

function isValidGroceryBarcode(value: string): boolean {
  return [8, 12, 13, 14].includes(value.length);
}

export function Scanner({
  onScan,
  paused = false,
}: ScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const onScanRef = useRef(onScan);

  const lastBarcodeRef = useRef<{
    barcode: string;
    timestamp: number;
  } | null>(null);

  const [cameraError, setCameraError] =
    useState<string | null>(null);

  const [scannerMessage, setScannerMessage] =
    useState("Point the camera at the barcode");

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (paused) {
      controlsRef.current?.stop();
      controlsRef.current = null;
      return;
    }

    const currentVideo = videoRef.current;

    if (!currentVideo) {
      return;
    }

    const video: HTMLVideoElement = currentVideo;

    let cancelled = false;

    const reader = new BrowserMultiFormatReader();

    async function startScanner() {
      setCameraError(null);
      setScannerMessage("Starting camera...");

      if (
        !window.isSecureContext &&
        window.location.hostname !== "localhost"
      ) {
        setCameraError(
          "Camera access requires HTTPS. Open the deployed HTTPS URL on your phone."
        );

        return;
      }

      try {
        const controls =
          await reader.decodeFromConstraints(
            {
              audio: false,

              video: {
                facingMode: {
                  ideal: "environment",
                },

                width: {
                  ideal: 1920,
                },

                height: {
                  ideal: 1080,
                },

                advanced: [
                  {
                    focusMode: "continuous",
                  } as MediaTrackConstraintSet,
                ],
              },
            },
            video,
            (result) => {
              if (!result || cancelled) {
                return;
              }

              const barcode = cleanBarcode(
                result.getText()
              );

              if (!isValidGroceryBarcode(barcode)) {
                setScannerMessage(
                  `Unsupported code detected: ${barcode}`
                );

                return;
              }

              const now = Date.now();
              const previous =
                lastBarcodeRef.current;

              if (
                previous &&
                previous.barcode === barcode &&
                now - previous.timestamp < 5000
              ) {
                return;
              }

              lastBarcodeRef.current = {
                barcode,
                timestamp: now,
              };

              setScannerMessage(
                `Barcode detected: ${barcode}`
              );

              onScanRef.current(barcode);
            }
          );

        if (cancelled) {
          controls.stop();
          return;
        }

        controlsRef.current = controls;

        setScannerMessage(
          "Place the complete barcode inside the frame"
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : String(error);

        console.error("Barcode scanner error:", error);

        if (
          message.includes("NotAllowed") ||
          message.includes("Permission")
        ) {
          setCameraError(
            "Camera permission was denied. Allow camera permission in your browser settings and reload."
          );
        } else if (
          message.includes("NotFound") ||
          message.includes(
            "Requested device not found"
          )
        ) {
          setCameraError(
            "No usable camera was found."
          );
        } else {
          setCameraError(
            `Could not start camera: ${message}`
          );
        }
      }
    }

    void startScanner();

    return () => {
      cancelled = true;

      controlsRef.current?.stop();
      controlsRef.current = null;

      const stream =
        video.srcObject as MediaStream | null;

      stream
        ?.getTracks()
        .forEach((track) => track.stop());

      video.srcObject = null;
    };
  }, [paused]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <video
        id="video"
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="h-full w-full bg-black object-cover"
      />

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="relative h-48 w-[88%] max-w-md overflow-hidden rounded-3xl border-2 border-emerald-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]">
          <div className="absolute left-0 right-0 top-1/2 h-0.5 animate-pulse bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,1)]" />
        </div>
      </div>

      <div className="absolute left-4 right-4 top-5 z-20 rounded-2xl bg-black/70 px-4 py-3 text-center backdrop-blur">
        <p className="text-sm font-medium text-white">
          {scannerMessage}
        </p>

        <p className="mt-1 text-xs text-zinc-300">
          Hold the phone steady and avoid glare
        </p>
      </div>

      {cameraError && (
        <div className="absolute left-4 right-4 top-28 z-30 rounded-2xl border border-red-400/40 bg-red-950/95 p-4 text-center text-sm text-red-100">
          {cameraError}
        </div>
      )}
    </div>
  );
}