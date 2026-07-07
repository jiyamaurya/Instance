"use client";

/**
 * usePosts — paginated feed with infinite scroll.
 *
 * Returns:
 *  - posts:       array of posts so far
 *  - loading:     initial fetch in flight
 *  - loadingMore: subsequent page in flight
 *  - error:       last error message
 *  - hasMore:     more pages available
 *  - loadMore:    fetch next page
 *  - refresh:     refetch from page 1
 */
import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

export function usePosts(scope = "feed", scopeParam = "") {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const fetchPage = useCallback(
    async (pageNum, replace = false) => {
      try {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

        let url = "/posts?page=" + pageNum + "&limit=12";
        if (scope === "user" && scopeParam) url += `&userId=${scopeParam}`;
        const { data } = await api.get(url);
        setPosts((prev) => (replace ? data.posts : [...prev, ...data.posts]));
        setHasMore(Boolean(data.hasMore));
        setPage(pageNum);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load posts");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [scope, scopeParam]
  );

  useEffect(() => {
    fetchPage(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, scopeParam]);

  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    fetchPage(page + 1);
  }, [fetchPage, page, hasMore, loadingMore]);

  const refresh = useCallback(() => fetchPage(1, true), [fetchPage]);

  return { posts, loading, loadingMore, error, hasMore, loadMore, refresh, setPosts };
}
