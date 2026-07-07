"use client";

import { useEffect, useRef } from "react";
import PostCard from "@/components/PostCard";
import { PostCardSkeleton } from "@/components/Skeleton";
import { usePosts } from "@/hooks/usePosts";
import { useSocketEvent } from "@/context/SocketContext";

export default function FeedPage() {
  const { posts, loading, loadingMore, error, hasMore, loadMore, refresh, setPosts } =
    usePosts("feed");
  const sentinelRef = useRef(null);

  // Live: remove a post if it's deleted elsewhere.
  useSocketEvent("post:delete", ({ postId }) => {
    setPosts((prev) => prev.filter((p) => String(p._id) !== String(postId)));
  });

  // Infinite scroll observer
  useEffect(() => {
    if (!sentinelRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && loadMore());
      },
      { rootMargin: "300px" }
    );
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [loadMore]);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Feed</h1>
        <button
          onClick={refresh}
          className="text-sm text-accent-500 hover:underline"
        >
          Refresh
        </button>
      </header>

      {loading && (
        <div className="space-y-6">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
          {error}
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="rounded-xl bg-ink-100 dark:bg-ink-800 p-8 text-center text-sm text-ink-500">
          No posts yet. Tap the plus button to share the first one!
        </div>
      )}

      {posts.map((p) => (
        <PostCard
          key={p._id}
          post={p}
          onRemove={(id) => setPosts((prev) => prev.filter((x) => x._id !== id))}
        />
      ))}

      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-6 text-sm text-ink-500">
          {loadingMore ? "Loading more…" : "Scroll to load more"}
        </div>
      )}
      {!hasMore && posts.length > 0 && (
        <p className="py-6 text-center text-xs text-ink-400">You're all caught up</p>
      )}
    </div>
  );
}
