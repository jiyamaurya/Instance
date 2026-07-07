"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import EditProfileModal from "@/components/EditProfileModal";
import PostCard from "@/components/PostCard";
import { ProfileSkeleton, PostCardSkeleton } from "@/components/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/context/ToastContext";
import { useSocketEvent } from "@/context/SocketContext";

export default function ProfilePage() {
  const { username } = useParams();
  const router = useRouter();
  const { user: me } = useAuth();

  const [data, setData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);

  const loadProfile = async () => {
    try {
      const { data } = await api.get(`/users/${username}`);
      setData(data.user);
      const { data: p } = await api.get(`/posts?userId=${data.user.id}&limit=30`);
      setPosts(p.posts);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  // If the logged-in user (e.g. avatar/bio) updates, sync the local profile view.
  useEffect(() => {
    if (me && data && (me._id || me.id) === data.id) {
      setData((prev) => ({
        ...prev,
        fullName: me.fullName,
        bio: me.bio,
        avatar: me.avatar,
        username: me.username,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  useSocketEvent("post:delete", ({ postId }) => {
    setPosts((prev) => prev.filter((p) => String(p._id) !== String(postId)));
  });

  const toggleFollow = async () => {
    try {
      setFollowBusy(true);
      const { data: r } = await api.post(`/users/${data.id}/follow`);
      setData((prev) => ({
        ...prev,
        isFollowing: r.following,
        followersCount: r.followersCount,
      }));
    } catch {
      toast.error("Failed to update follow");
    } finally {
      setFollowBusy(false);
    }
  };

  if (loading) return <ProfileSkeleton />;
  if (error)
    return (
      <div className="rounded-xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
        {error}
      </div>
    );
  if (!data) return null;

  const isMe = me && String(me._id || me.id) === String(data.id);

  return (
    <div className="space-y-6">
      <header className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <Avatar src={data.avatar?.url} name={data.username} size="xl" />
        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold">{data.username}</h1>
            {isMe ? (
              <>
                <Button variant="secondary" onClick={() => setEditOpen(true)}>
                  Edit profile
                </Button>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    if (!confirm("Permanently delete your account?")) return;
                    try {
                      await api.delete("/auth/me");
                      toast.success("Account deleted");
                      router.replace("/login");
                    } catch {
                      toast.error("Failed to delete account");
                    }
                  }}
                >
                  Delete account
                </Button>
              </>
            ) : (
              <Button onClick={toggleFollow} loading={followBusy}>
                {data.isFollowing ? "Following" : "Follow"}
              </Button>
            )}
          </div>
          <div className="flex gap-6 text-sm">
            <span><b>{data.postsCount || 0}</b> posts</span>
            <span><b>{data.followersCount || 0}</b> followers</span>
            <span><b>{data.followingCount || 0}</b> following</span>
          </div>
          <div>
            <p className="font-semibold">{data.fullName}</p>
            <p className="whitespace-pre-wrap text-sm text-ink-700 dark:text-ink-300">
              {data.bio || "No bio yet."}
            </p>
          </div>
        </div>
      </header>

      <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} />

      <div className="grid grid-cols-3 gap-1 sm:gap-2">
        {posts.length === 0 && (
          <div className="col-span-3 rounded-xl bg-ink-100 dark:bg-ink-800 p-10 text-center text-sm text-ink-500">
            No posts yet.
          </div>
        )}
        {posts.map((p) => (
          <div
            key={p._id}
            className="relative aspect-square overflow-hidden rounded-lg bg-ink-100 dark:bg-ink-800"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image?.url}
              alt={p.caption || ""}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
