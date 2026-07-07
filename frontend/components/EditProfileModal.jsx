"use client";

import { useState, useRef } from "react";
import Modal from "./Modal";
import Avatar from "./Avatar";
import Button from "./Button";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/context/ToastContext";

export default function EditProfileModal({ open, onClose }) {
  const { user, setUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatar?.url || "");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Image only");
    if (f.size > 5 * 1024 * 1024) return toast.error("Max 5 MB");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("fullName", fullName);
      fd.append("bio", bio);
      if (file) fd.append("avatar", file);
      const { data } = await api.put("/users/me", fd);
      setUser(data.user);
      toast.success("Profile updated");
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit profile" maxWidth="max-w-lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar src={preview} name={fullName || user?.username} size="lg" />
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => fileRef.current?.click()}
            >
              Change photo
            </Button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
            <p className="mt-2 text-xs text-ink-500">JPG/PNG, max 5 MB.</p>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-ink-500">Full name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value.slice(0, 60))}
            className="mt-1 w-full rounded-xl bg-ink-100 dark:bg-ink-800 p-2.5 text-sm outline-none focus:ring-2 focus:ring-accent-400"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-ink-500">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value.slice(0, 160))}
            rows={3}
            className="mt-1 w-full rounded-xl bg-ink-100 dark:bg-ink-800 p-2.5 text-sm outline-none focus:ring-2 focus:ring-accent-400 resize-none"
          />
          <div className="text-right text-xs text-ink-400">{bio.length}/160</div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Save</Button>
        </div>
      </form>
    </Modal>
  );
}
