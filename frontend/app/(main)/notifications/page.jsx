"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import Avatar from "@/components/Avatar";
import Link from "next/link";
import { timeAgo } from "@/lib/utils";
import { useSocketEvent } from "@/context/SocketContext";
import { FiHeart, FiMessageCircle, FiUserPlus } from "react-icons/fi";

const iconFor = (type) => {
  if (type === "like") return <FiHeart className="text-accent-500" />;
  if (type === "comment") return <FiMessageCircle className="text-blue-500" />;
  return <FiUserPlus className="text-emerald-500" />;
};

const messageFor = (n) => {
  const who = n.sender?.username || "someone";
  if (n.type === "like") return `${who} liked your post`;
  if (n.type === "comment") return `${who} commented: "${(n.text || "").slice(0, 50)}"`;
  return `${who} started following you`;
};

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get("/notifications");
      setItems(data.notifications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    api.post("/notifications/read").catch(() => {});
  }, []);

  useSocketEvent("notification:new", (n) => {
    setItems((prev) => [{ ...n, sender: n.sender, post: n.post, read: false }, ...prev]);
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Notifications</h1>
      {loading && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-14 rounded-xl" />
          ))}
        </div>
      )}
      {!loading && items.length === 0 && (
        <p className="rounded-xl bg-ink-100 dark:bg-ink-800 p-8 text-center text-sm text-ink-500">
          No notifications yet.
        </p>
      )}
      <ul className="divide-y divide-ink-200 dark:divide-ink-800 rounded-xl bg-white dark:bg-ink-900 ring-1 ring-ink-200 dark:ring-ink-800 overflow-hidden">
        {items.map((n) => (
          <li
            key={n._id}
            className={`flex items-center gap-3 px-4 py-3 ${n.read ? "" : "bg-accent-50/60 dark:bg-accent-500/5"}`}
          >
            <Avatar src={n.sender?.avatar?.url} name={n.sender?.username} />
            <div className="flex-1">
              <p className="text-sm">{messageFor(n)}</p>
              <p className="text-xs text-ink-500">{timeAgo(n.createdAt)}</p>
            </div>
            {n.post && (
              <Link
                href={`/post/${n.post?._id || n.post}`}
                className="text-xs text-accent-500 hover:underline"
              >
                View
              </Link>
            )}
            <span className="ml-1">{iconFor(n.type)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
