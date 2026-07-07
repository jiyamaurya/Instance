"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiMessageCircle, FiBookmark, FiMoreHorizontal, FiTrash2 } from "react-icons/fi";
import { FaBookmark } from "react-icons/fa";
import api from "@/lib/api";
import Avatar from "./Avatar";
import LikeButton from "./LikeButton";
import CommentBox from "./CommentBox";
import Modal from "./Modal";
import { timeAgo, truncate } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useSocketEvent } from "@/context/SocketContext";
import { toast } from "@/context/ToastContext";

export default function PostCard({ post, onRemove }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [openComments, setOpenComments] = useState(false);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [menuOpen, setMenuOpen] = useState(false);

  const isOwner = user && String(post.user?._id) === String(user._id || user.id);

  useSocketEvent("post:delete", (payload) => {
    if (String(payload.postId) === String(post._id)) onRemove?.(post._id);
  });

  const handleDoubleClick = () => {
    // Dispatch a custom event so LikeButton picks it up.
    window.dispatchEvent(new CustomEvent("like:toggle", { detail: post._id }));
  };

  const toggleSave = async () => {
    if (!user) return;
    try {
      const next = !saved;
      setSaved(next);
      const { data } = await api.post(`/posts/${post._id}/save`);
      setSaved(data.saved);
      toast.success(data.saved ? "Saved" : "Removed from saved");
    } catch {
      setSaved((v) => !v);
      toast.error("Failed to update save");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this post?")) return;
    try {
      await api.delete(`/posts/${post._id}`);
      toast.success("Post deleted");
      onRemove?.(post._id);
    } catch {
      toast.error("Failed to delete post");
    }
  };

  return (
    <article className="overflow-hidden rounded-2xl bg-white dark:bg-ink-900 ring-1 ring-ink-200 dark:ring-ink-800 transition-shadow hover:shadow-md">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3">
        <Link href={`/profile/${post.user?.username}`}>
          <Avatar src={post.user?.avatar?.url} name={post.user?.username} size="sm" />
        </Link>
        <div className="flex-1">
          <Link
            href={`/profile/${post.user?.username}`}
            className="text-sm font-semibold hover:underline"
          >
            {post.user?.username}
          </Link>
          <p className="text-xs text-ink-500">
            {post.user?.fullName} · {timeAgo(post.createdAt)}
          </p>
        </div>
        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded-full p-1.5 hover:bg-ink-100 dark:hover:bg-ink-800"
              aria-label="More"
            >
              <FiMoreHorizontal size={18} />
            </button>
            {menuOpen && (
              <div
                className="absolute right-0 top-9 z-10 w-32 overflow-hidden rounded-xl bg-white dark:bg-ink-900 ring-1 ring-ink-200 dark:ring-ink-800 shadow-lg"
                onMouseLeave={() => setMenuOpen(false)}
              >
                <button
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  <FiTrash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Image */}
      <div className="relative aspect-square w-full bg-ink-100 dark:bg-ink-800" onDoubleClick={handleDoubleClick}>
        {post.image?.url ? (
          <Image
            src={post.image.url}
            alt={post.caption || "post image"}
            fill
            sizes="(max-width: 768px) 100vw, 600px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink-400">No image</div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          <LikeButton post={post} />
          <button
            onClick={() => setOpenComments(true)}
            className="inline-flex items-center gap-1.5"
            aria-label="Comments"
          >
            <FiMessageCircle size={22} />
            <span className="text-sm tabular-nums">{commentsCount}</span>
          </button>
        </div>
        <button onClick={toggleSave} aria-label={saved ? "Unsave" : "Save"}>
          {saved ? <FaBookmark className="text-accent-500" size={20} /> : <FiBookmark size={22} />}
        </button>
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-4 pb-3 text-sm">
          <span className="mr-2 font-semibold">{post.user?.username}</span>
          <span className="whitespace-pre-wrap break-words">{truncate(post.caption, 2200)}</span>
        </div>
      )}

      {/* View all comments trigger */}
      {commentsCount > 0 && (
        <button
          onClick={() => setOpenComments(true)}
          className="px-4 pb-3 text-xs text-ink-500 hover:text-ink-700 dark:hover:text-ink-300"
        >
          View all comments
        </button>
      )}

      {/* Comments modal */}
      <Modal
        open={openComments}
        onClose={() => setOpenComments(false)}
        title={`Comments (${commentsCount})`}
        maxWidth="max-w-xl"
      >
        <CommentBox postId={post._id} onCountChange={setCommentsCount} />
      </Modal>
    </article>
  );
}
