"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import PostCard from "@/components/PostCard";
import { PostCardSkeleton } from "@/components/Skeleton";

export default function SinglePostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/posts/${id}`);
        setPost(data.post);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load post");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <PostCardSkeleton />;
  if (error)
    return (
      <div className="rounded-xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
        {error}
      </div>
    );
  if (!post) return null;

  return (
    <div>
      <PostCard post={post} onRemove={() => window.history.back()} />
    </div>
  );
}
