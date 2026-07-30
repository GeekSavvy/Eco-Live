"use client";
import { useEffect, useRef } from "react";
import { Camera, X } from "lucide-react";

export function CaptureOverlay({
  open,
  videoEl,
  onCapture,
  onClose,
}: {
  open: boolean;
  videoEl: HTMLVideoElement | null;
  onCapture: (blob: Blob) => void;
  onClose: () => void;
}) {
  const stageRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function capture() {
    if (!videoEl || !stageRef.current) return;
    const w = videoEl.videoWidth || 1280;
    const h = videoEl.videoHeight || 720;
    const canvas = stageRef.current;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoEl, 0, 0, w, h);
    canvas.toBlob(
      (blob) => {
        if (blob) onCapture(blob);
      },
      "image/jpeg",
      0.85
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col">
      {/* Mirrored preview hugging the live stream */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-full max-w-md aspect-[3/4] rounded-3xl overflow-hidden border-4 border-emerald-500/60">
          {videoEl && (
            <video
              ref={(el) => {
                if (el && videoEl && el.srcObject !== videoEl.srcObject && videoEl.srcObject) {
                  el.srcObject = videoEl.srcObject;
                  el.play().catch(() => {});
                }
              }}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          )}
          <canvas ref={stageRef} className="hidden" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-center">
            <p className="text-white text-xs bg-black/50 inline-block px-2 py-1 rounded">
              Point at the product, then tap Capture
            </p>
          </div>
        </div>
      </div>
      <div className="p-6 flex justify-around items-center">
        <button
          onClick={onClose}
          className="w-14 h-14 rounded-full bg-zinc-700 text-white flex items-center justify-center"
          aria-label="Close"
        >
          <X size={20} />
        </button>
        <button
          onClick={capture}
          className="w-20 h-20 rounded-full bg-white border-4 border-emerald-500 flex items-center justify-center shadow-2xl active:scale-95 transition"
          aria-label="Capture"
        >
          <Camera size={32} className="text-emerald-700" />
        </button>
        <div className="w-14 h-14" />
      </div>
    </div>
  );
}
