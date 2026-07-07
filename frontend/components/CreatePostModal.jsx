"use client";

import { useState, useRef } from "react";
import { FiImage, FiX } from "react-icons/fi";
import Modal from "./Modal";
import Button from "./Button";
import api from "@/lib/api";
import { toast } from "@/context/ToastContext";

export default function CreatePostModal({ open, onClose, onCreated }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  const reset = () => {
    setFile(null);
    setPreview("");
    setCaption("");
  };

  const onPick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("Image must be under 10 MB");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please choose an image first");
      return;
    }
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("image", file);
      fd.append("caption", caption);
      const { data } = await api.post("/posts", fd);
      toast.success("Posted!");
      onCreated?.(data.post);
      reset();
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose?.();
      }}
      title="Create new post"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <div className="aspect-square w-full overflow-hidden rounded-xl border border-dashed border-ink-300 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 flex items-center justify-center">
          {preview ? (
            <div className="relative h-full w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPreview("");
                }}
                className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                aria-label="Remove"
              >
                <FiX size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex flex-col items-center gap-2 text-ink-500 hover:text-accent-500"
            >
              <FiImage size={40} />
              <span className="text-sm">Click to choose an image</span>
              <span className="text-xs text-ink-400">JPG, PNG, WEBP up to 10 MB</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onPick}
          />
        </div>

        <div className="flex flex-col">
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value.slice(0, 2200))}
            rows={8}
            placeholder="Write a caption…"
            className="w-full resize-none rounded-xl bg-ink-100 dark:bg-ink-800 p-3 text-sm outline-none focus:ring-2 focus:ring-accent-400"
          />
          <div className="mt-1 text-right text-xs text-ink-400">{caption.length}/2200</div>
          <div className="mt-auto flex justify-end gap-2 pt-3">
            <Button variant="secondary" type="button" onClick={() => { reset(); onClose?.(); }}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} disabled={!file}>
              Share
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
