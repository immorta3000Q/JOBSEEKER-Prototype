"use client";

import { useMutation } from "@tanstack/react-query";
import { updateResumeUrl, getResumeUploadUrl } from "@/app/actions";
import { useCallback, useRef, useState } from "react";

// ── Types ───────────────────────────────────────────────────────────────────
interface UploadResult {
  resumeUrl: string;
  demo: boolean;
}

interface ResumeUploadProps {
  /** The authenticated user's ID — used to update profiles.resume_url */
  userId: string;
  /** Optional: called after the full upload + DB update succeeds */
  onSuccess?: (resumeUrl: string) => void;
}

// ── Accepted MIME types ─────────────────────────────────────────────────────
const ACCEPTED = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const ACCEPTED_LABEL = "PDF or Word (.doc, .docx)";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

// ── Upload orchestration ────────────────────────────────────────────────────
async function uploadResume(file: File, userId: string): Promise<UploadResult> {
  // Step 1 — Get presigned URL from our Server Action (AWS creds stay server-side)
  const { presignedUrl, publicUrl, demo, error: actionError } = await getResumeUploadUrl(
    file.name,
    file.type,
    userId
  );

  if (actionError || !presignedUrl) {
    throw new Error(actionError ?? "Failed to get upload URL.");
  }

  // Step 2 — PUT the file directly to S3 using the presigned URL
  const uploadRes = await fetch(presignedUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });

  if (!uploadRes.ok) {
    throw new Error("File upload to S3 failed.");
  }

  // Step 3 — Update profiles.resume_url via server action
  const { success, error } = await updateResumeUrl(userId, publicUrl);
  if (!success) throw new Error(error ?? "Failed to save resume URL.");

  return { resumeUrl: publicUrl, demo };
}

// ── File size formatter ─────────────────────────────────────────────────────
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── Component ───────────────────────────────────────────────────────────────
export default function ResumeUpload({ userId, onSuccess }: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const mutation = useMutation<UploadResult, Error, File>({
    mutationFn: (f) => uploadResume(f, userId),
    onSuccess: (data) => {
      onSuccess?.(data.resumeUrl);
    },
  });

  // ── File validation ───────────────────────────────────────────────────────
  const validate = useCallback((f: File): string | null => {
    if (!ACCEPTED.includes(f.type)) return `Only ${ACCEPTED_LABEL} files are accepted.`;
    if (f.size > MAX_BYTES) return `File is too large. Maximum size is 10 MB.`;
    return null;
  }, []);

  const handleFileSelect = useCallback(
    (f: File) => {
      const err = validate(f);
      setValidationError(err);
      setFile(f);
      mutation.reset();
    },
    [validate, mutation]
  );

  // ── Drag-and-drop handlers ────────────────────────────────────────────────
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFileSelect(dropped);
    },
    [handleFileSelect]
  );

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = () => setIsDragging(false);

  // ── Upload trigger ────────────────────────────────────────────────────────
  const handleUpload = () => {
    if (!file || validationError) return;
    mutation.mutate(file);
  };

  const isUploading = mutation.isPending;
  const isSuccess = mutation.isSuccess;
  const uploadError = mutation.error?.message ?? null;

  // ── Derived state ─────────────────────────────────────────────────────────
  const canUpload = !!file && !validationError && !isUploading && !isSuccess;

  return (
    <div className="w-full max-w-xl">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-white">Resume</h3>
        <p className="text-xs text-white/40 mt-0.5">
          Upload your CV — {ACCEPTED_LABEL}, max 10 MB
        </p>
      </div>

      {/* ── Drop zone ─────────────────────────────────────────────────────── */}
      {!isSuccess && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop your resume here or click to browse"
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          className={`
            relative flex flex-col items-center justify-center gap-3
            w-full rounded-2xl border-2 border-dashed
            px-6 py-10 cursor-pointer select-none
            transition-all duration-200 outline-none
            focus-visible:ring-2 focus-visible:ring-violet-500/50
            ${
              isDragging
                ? "border-violet-500 bg-violet-500/10 scale-[1.01]"
                : file && !validationError
                ? "border-violet-500/40 bg-violet-500/5"
                : "border-white/[0.12] bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]"
            }
          `}
        >
          {/* Upload icon */}
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
              isDragging ? "bg-violet-500/20" : "bg-white/[0.05]"
            }`}
          >
            {isUploading ? (
              <svg
                className="w-6 h-6 text-violet-400 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              <svg
                className={`w-6 h-6 transition-colors duration-200 ${
                  isDragging ? "text-violet-400" : "text-white/30"
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
            )}
          </div>

          {/* Label */}
          {isUploading ? (
            <div className="text-center">
              <p className="text-sm font-medium text-violet-300">Uploading…</p>
              <p className="text-xs text-white/35 mt-1">{file?.name}</p>
            </div>
          ) : file ? (
            <div className="text-center">
              <p className="text-sm font-semibold text-white">{file.name}</p>
              <p className="text-xs text-white/40 mt-1">{formatBytes(file.size)}</p>
              {!validationError && (
                <p className="text-xs text-violet-400 mt-1">Click to change file</p>
              )}
            </div>
          ) : (
            <div className="text-center">
              <p className="text-sm font-medium text-white/70">
                {isDragging ? "Drop it here!" : "Drag & drop or click to browse"}
              </p>
              <p className="text-xs text-white/35 mt-1">{ACCEPTED_LABEL} · max 10 MB</p>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            accept=".pdf,.doc,.docx"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileSelect(f);
              e.target.value = "";
            }}
          />
        </div>
      )}

      {/* ── Success state ──────────────────────────────────────────────────── */}
      {isSuccess && (
        <div className="flex items-start gap-4 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-emerald-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-emerald-300">
              Resume uploaded successfully
              {mutation.data?.demo && (
                <span className="ml-2 text-xs font-normal text-emerald-400/60">
                  (demo mode)
                </span>
              )}
            </p>
            <p className="text-xs text-white/40 mt-1 truncate" title={mutation.data?.resumeUrl}>
              {mutation.data?.resumeUrl}
            </p>
          </div>
          <button
            onClick={() => {
              mutation.reset();
              setFile(null);
            }}
            className="shrink-0 text-xs text-white/35 hover:text-white/60 transition-colors"
          >
            Replace
          </button>
        </div>
      )}

      {/* ── Validation / upload error ──────────────────────────────────────── */}
      {(validationError || uploadError) && !isSuccess && (
        <div className="flex items-center gap-2.5 mt-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          {validationError ?? uploadError}
        </div>
      )}

      {/* ── Upload button ──────────────────────────────────────────────────── */}
      {!isSuccess && (
        <button
          onClick={handleUpload}
          disabled={!canUpload}
          className={`
            mt-4 w-full py-2.5 px-4 rounded-xl font-semibold text-sm
            flex items-center justify-center gap-2
            transition-all duration-200 ease-out
            ${
              canUpload
                ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-900/40 hover:from-violet-500 hover:to-indigo-500 hover:-translate-y-0.5 active:scale-[0.98]"
                : "bg-white/[0.06] text-white/25 cursor-not-allowed"
            }
          `}
        >
          {isUploading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Uploading…
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              Upload Resume
            </>
          )}
        </button>
      )}
    </div>
  );
}
