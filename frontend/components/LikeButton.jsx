"use client";

import { useState, useRef, useEffect } from "react";
import { FiHeart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useSocketEvent } from "@/context/SocketContext";
import { cn } from "@/lib/utils";
import { toast } from "@/context/ToastContext";

export default function LikeButton({ post, onChange }) {
  const { user } = useAuth();
  const likedInit = !!(
    user &&
    post.likes?.some?.((id) => String(id) === String(user._id || user.id))
  );
  const [liked, setLiked] = useState(likedInit);
  const [count, setCount] = useState(post.likesCount || post.likes?.length || 0);
  const [burst, setBurst] = useState(false);
  const lastTapRef = useRef(0);

  useEffect(() => {
    setLiked(likedInit);
    setCount(post.likesCount || post.likes?.length || 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post._id, post.likesCount]);

  // Real-time sync
  useSocketEvent("post:like", (payload) => {
    if (String(payload.postId) !== String(post._id)) return;
    setCount(payload.likesCount);
    if (String(payload.likedBy) === String(user?._id || user?.id)) {
      setLiked(true);
    }
  });

  const toggle = async () => {
    if (!user) return;
    try {
      // Optimistic
      setLiked((v) => !v);
      setCount((c) => c + (liked ? -1 : 1));
      if (!liked) {
        setBurst(true);
        setTimeout(() => setBurst(false), 700);
      }
      const { data } = await api.post(`/posts/${post._id}/like`);
      if (typeof data.likesCount === "number") setCount(data.likesCount);
      onChange?.({ liked: data.liked, likesCount: data.likesCount });
    } catch (e) {
      // Rollback
      setLiked((v) => !v);
      setCount((c) => c + (liked ? 1 : -1));
      toast.error("Failed to update like");
    }
  };

  // Double-tap on the image (handled in PostCard) also calls .toggle()
  useEffect(() => {
    const fn = (e) => {
      if (e.detail === post._id) toggle();
    };
    window.addEventListener("like:toggle", fn);
    return () => window.removeEventListener("like:toggle", fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liked, count]);

  return (
    <button
      onClick={toggle}
      aria-label={liked ? "Unlike" : "Like"}
      className={cn(
        "relative inline-flex items-center justify-center transition-transform active:scale-90"
      )}
    >
      {liked ? (
        <FaHeart className="text-accent-500" size={22} />
      ) : (
        <FiHeart size={22} />
      )}
      {burst && (
        <span className="pointer-events-none absolute -top-1 -right-1 text-accent-500 animate-heart-pop">
          <FaHeart size={16} />
        </span>
      )}
      <span className="ml-1.5 text-sm tabular-nums">{count}</span>
    </button>
  );
}
