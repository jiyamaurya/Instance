"use client";

/**
 * ProtectedRoute — client-side guard.
 *  - While the auth probe is running, shows a loading skeleton.
 *  - If not logged in, redirects to /login (preserving the target).
 */
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { PostCardSkeleton } from "./Skeleton";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-md py-10">
        <PostCardSkeleton />
        <div className="mt-4">
          <PostCardSkeleton />
        </div>
      </div>
    );
  }

  return children;
}
