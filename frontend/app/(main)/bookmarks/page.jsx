"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import PostCard from "@/components/PostCard";
import { PostCardSkeleton } from "@/components/Skeleton";
import { useSocketEvent } from "@/context/SocketContext";

export default function BookmarksPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get("/posts/saved");
      setPosts(data.posts);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useSocketEvent("post:delete", ({ postId }) => {
    setPosts((prev) => prev.filter((p) => String(p._id) !== String(postId)));
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Saved posts</h1>
      {loading && <PostCardSkeleton />}
      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
          {error}
        </div>
      )}
      {!loading && posts.length === 0 && (
        <p className="rounded-xl bg-ink-100 dark:bg-ink-800 p-8 text-center text-sm text-ink-500">
          You haven&apos;t saved any posts yet.
        </p>
      )}
      {posts.map((p) => (
        <PostCard
          key={p._id}
          post={p}
          onRemove={(id) => setPosts((prev) => prev.filter((x) => x._id !== id))}
        />
      ))}
    </div>
  );
}
