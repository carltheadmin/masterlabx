"use client";

import { useRef, useState } from "react";
import { AlertCircle, Check, FileText, Loader2, PlayCircle, UploadCloud, X } from "lucide-react";
import { formatBytes } from "@/lib/format";

export type UploadedFile = {
  id: string;
  path: string;
  publicUrl: string | null;
  originalName: string;
  size: number;
  contentType: string;
};

type Props = {
  purpose: "banner" | "product-skill" | "product-masterprompt" | "product-video" | "sample-video";
  productId?: string;
  label: string;
  hint: string;
  accept: string;
  maxMb: number;
  imagePreview?: boolean;
  /** Renders a native <video> player for the current file (sample videos). */
  videoPreview?: boolean;
  initial?: { path: string; url: string | null; name: string } | null;
  required?: boolean;
  onUploaded: (file: UploadedFile | null) => void;
  hiddenName: string;
};

export function UploadField({ purpose, productId, label, hint, accept, maxMb, imagePreview, videoPreview, initial, required, onUploaded, hiddenName }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState<UploadedFile | null>(null);
  const [removed, setRemoved] = useState(false);
  const [progressLabel, setProgressLabel] = useState("");

  async function handleFile(file: File | null) {
    setError("");
    if (!file) return;
    if (file.size > maxMb * 1024 * 1024) {
      setError(`Maximum size is ${maxMb} MB.`);
      return;
    }
    setUploading(true);
    setProgressLabel(`${file.name} · ${formatBytes(file.size)}`);
    try {
      const query = new URLSearchParams({ purpose });
      if (productId) query.set("productId", productId);
      const body = new FormData();
      body.set("file", file);
      const response = await fetch(`/api/admin/uploads?${query.toString()}`, { method: "POST", body });
      const payload = (await response.json().catch(() => ({}))) as UploadedFile & { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Upload failed. Please try again.");
        return;
      }
      setCurrent(payload);
      setRemoved(false);
      onUploaded(payload);
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
      setProgressLabel("");
    }
  }

  const previewSrc = current?.publicUrl ?? (removed ? null : initial?.url ?? null);
  // Browsers only play formats they support; MP4/H.264 is the safe default.
  const canPlayInline = Boolean(previewSrc) && /\.(mp4|webm|mov)(\?|$)/i.test(previewSrc ?? "");
  const currentName = current?.originalName ?? (removed ? null : initial?.name ?? null);

  return (
    <div>
      <label className="label">
        {label} {required && <span className="text-purple-bright">*</span>}
      </label>
      <input type="hidden" name={hiddenName} value={current?.id ?? ""} />
      <input type="hidden" name={`${hiddenName}Path`} value={current?.path ?? ""} />

      {videoPreview && previewSrc && canPlayInline && (
        <div className="mb-2 overflow-hidden rounded-xl border border-line bg-black">
          <video key={previewSrc} src={previewSrc} controls preload="metadata" playsInline className="aspect-video w-full" />
          <p className="flex items-center gap-1.5 border-t border-line bg-ink-2 px-3 py-2 text-[10.5px] text-faint">
            <PlayCircle size={11} /> This is what customers see on the product page.
          </p>
        </div>
      )}

      {imagePreview && previewSrc && (
        <div className="mb-2 overflow-hidden rounded-xl border border-line bg-[#0a0810]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewSrc} alt="Banner preview" className="aspect-video w-full object-cover" />
        </div>
      )}

      {currentName ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-ink-2 px-3 py-2.5">
          <p className="flex min-w-0 items-center gap-2 text-[12px] text-white">
            {current ? <Check size={13} className="shrink-0 text-emerald-300" /> : <FileText size={13} className="shrink-0 text-purple-bright" />}
            <span className="truncate">{currentName}</span>
            {current && <span className="shrink-0 text-[11px] text-faint">{formatBytes(current.size)}</span>}
            {!current && <span className="shrink-0 text-[10.5px] text-faint">(current)</span>}
          </p>
          <div className="flex gap-1">
            <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-ghost btn-sm">
              Replace
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrent(null);
                setRemoved(true);
                onUploaded(null);
              }}
              className="btn btn-ghost btn-sm px-2!"
              aria-label="Remove file"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line-strong bg-ink-2 px-4 py-5 text-center transition-colors hover:border-purple-bright disabled:opacity-60"
        >
          {uploading ? <Loader2 size={18} className="animate-spin text-purple-bright" /> : <UploadCloud size={18} className="text-purple-bright" />}
          <span className="text-[12px] font-semibold text-white">{uploading ? "Uploading…" : "Choose a file"}</span>
          <span className="text-[10.5px] text-faint">{progressLabel || hint}</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
      />

      {error && (
        <p className="error-text flex items-center gap-1.5">
          <AlertCircle size={12} /> {error}
        </p>
      )}
      {currentName && <p className="help">{hint}</p>}
      {removed && <input type="hidden" name={`${hiddenName}Removed`} value="true" />}
    </div>
  );
}
