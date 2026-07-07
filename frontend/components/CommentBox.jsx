"use client";

import { useEffect, useRef, useState } from "react";
import { FiSend, FiTrash2 } from "react-icons/fi";
import api from "@/lib/api";
import Avatar from "./Avatar";
import { timeAgo, cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useSocketEvent } from "@/context/SocketContext";
import { toast } from "@/context/ToastContext";

export default function CommentBox({ postId, onCountChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await api.get(`/comments/post/${postId}`);
        if (!mounted) return;
        setComments(data.comments);
      } catch {
        toast.error("Failed to load comments");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [postId]);

  useSocketEvent("comment:new", (payload) => {
    if (String(payload.postId) !== String(postId)) return;
    setComments((prev) => {
      if (prev.some((c) => String(c._id) === String(payload.comment._id))) return prev;
      return [payload.comment, ...prev];
    });
    onCountChange?.(payload.commentsCount);
  });

  useSocketEvent("comment:delete", (payload) => {
    if (String(payload.postId) !== String(postId)) return;
    setComments((prev) => prev.filter((c) => String(c._id) !== String(payload.commentId)));
    onCountChange?.(payload.commentsCount);
  });

  const submit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || posting) return;
    try {
      setPosting(true);
      const { data } = await api.post(`/comments/post/${postId}`, { text: value });
      setComments((prev) => {
        if (prev.some((c) => String(c._id) === String(data.comment._id))) return prev;
        return [data.comment, ...prev];
      });
      setText("");
      onCountChange?.(data.commentsCount);
    } catch {
      toast.error("Failed to post comment");
    } finally {
      setPosting(false);
      inputRef.current?.focus();
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/comments/${id}`);
      setComments((prev) => prev.filter((c) => String(c._id) !== String(id)));
    } catch {
      toast.error("Failed to delete comment");
    }
  };

  return (
    <div className="space-y-3">
      <div className="max-h-80 overflow-y-auto pr-1 space-y-3">
        {loading && (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="skeleton h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <div className="skeleton h-3 w-32" />
                  <div className="skeleton h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
        )}
        {!loading && comments.length === 0 && (
          <p className="py-6 text-center text-sm text-ink-500">
            No comments yet. Be the first.
          </p>
        )}
        {comments.map((c) => (
          <div key={c._id} className="flex gap-3">
            <Avatar src={c.user?.avatar?.url} name={c.user?.username} size="sm" />
            <div className="flex-1 rounded-xl bg-ink-100/70 dark:bg-ink-800/60 px-3 py-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold">
                  {c.user?.username || "user"}{" "}
                  <span className="ml-1 text-xs font-normal text-ink-500">
                    {timeAgo(c.createdAt)}
                  </span>
                </p>
                {user && String(c.user?._id) === String(user._id || user.id) && (
                  <button
                    onClick={() => remove(c._id)}
                    className="text-ink-400 hover:text-red-500"
                    aria-label="Delete comment"
                  >
                    <FiTrash2 size={14} />
                  </button>
                )}
              </div>
              <p className="text-sm leading-snug break-words">{c.text}</p>
            </div>
          </div>
        ))}
      </div>
      {user && (
        <form onSubmit={submit} className="flex items-center gap-2 border-t border-ink-200 dark:border-ink-800 pt-3">
          <Avatar src={user.avatar?.url} name={user.username} size="sm" />
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment…"
            className={cn(
              "flex-1 rounded-full bg-ink-100 dark:bg-ink-800 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-accent-400"
            )}
          />
          <button
            type="submit"
            disabled={!text.trim() || posting}
            className="rounded-full bg-accent-500 p-2 text-white disabled:opacity-50"
            aria-label="Send"
          >
            <FiSend size={16} />
          </button>
        </form>
      )}
    </div>
  );
}
