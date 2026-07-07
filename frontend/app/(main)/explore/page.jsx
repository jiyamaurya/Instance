"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";
import Avatar from "@/components/Avatar";
import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import PostCard from "@/components/PostCard";
import { PostCardSkeleton } from "@/components/Skeleton";

export default function ExplorePage() {
  const params = useSearchParams();
  const initialQ = params.get("q") || "";
  const [q, setQ] = useState(initialQ);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  // Initial: load latest posts for "explore"
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/posts?page=1&limit=18");
        setPosts(data.posts);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Search users when q changes
  useEffect(() => {
    if (!q.trim()) {
      setUsers([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        setSearching(true);
        const { data } = await api.get(`/users/search?q=${encodeURIComponent(q.trim())}`);
        setUsers(data.users);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Explore</h1>
      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex items-center gap-2 rounded-full bg-ink-100 dark:bg-ink-800 px-4 py-2.5"
      >
        <FiSearch className="text-ink-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search users"
          className="w-full bg-transparent text-sm outline-none"
        />
      </form>

      {q.trim() && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-ink-500">People</h2>
          {searching && <div className="skeleton h-12 rounded-xl" />}
          {!searching && users.length === 0 && (
            <p className="text-sm text-ink-400">No users match “{q}”.</p>
          )}
          {users.map((u) => (
            <Link
              key={u._id}
              href={`/profile/${u.username}`}
              className="flex items-center gap-3 rounded-xl bg-white dark:bg-ink-900 ring-1 ring-ink-200 dark:ring-ink-800 p-3 hover:bg-ink-50 dark:hover:bg-ink-800"
            >
              <Avatar src={u.avatar?.url} name={u.username} />
              <div>
                <p className="text-sm font-semibold">{u.username}</p>
                <p className="text-xs text-ink-500">{u.fullName}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!q.trim() && (
        <div className="space-y-6">
          <h2 className="text-sm font-semibold text-ink-500">Recent posts</h2>
          {loading && (
            <div className="space-y-6">
              <PostCardSkeleton />
              <PostCardSkeleton />
            </div>
          )}
          {posts.map((p) => (
            <PostCard key={p._id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
