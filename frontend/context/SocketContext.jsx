"use client";

/**
 * SocketContext — exposes a single shared socket.io connection and
 * a small pub/sub for incoming events. Components subscribe via useSocketEvent.
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const listenersRef = useRef(new Map());

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      setConnected(false);
      return;
    }
    const s = getSocket();
    if (!s) return;

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const relay = (event) => (payload) => {
      const set = listenersRef.current.get(event);
      if (set) set.forEach((cb) => cb(payload));
    };

    s.on("connect", onConnect);
    s.on("disconnect", onDisconnect);
    s.on("post:like", relay("post:like"));
    s.on("post:delete", relay("post:delete"));
    s.on("comment:new", relay("comment:new"));
    s.on("comment:delete", relay("comment:delete"));
    s.on("notification:new", relay("notification:new"));

    // Force connect if it isn't already
    if (!s.connected) s.connect();

    return () => {
      s.off("connect", onConnect);
      s.off("disconnect", onDisconnect);
      s.off("post:like");
      s.off("post:delete");
      s.off("comment:new");
      s.off("comment:delete");
      s.off("notification:new");
    };
  }, [user]);

  const subscribe = (event, cb) => {
    if (!listenersRef.current.has(event)) {
      listenersRef.current.set(event, new Set());
    }
    listenersRef.current.get(event).add(cb);
    return () => listenersRef.current.get(event)?.delete(cb);
  };

  const value = useMemo(() => ({ connected, subscribe }), [connected]);

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error("useSocket must be used inside <SocketProvider>");
  return ctx;
};

/** Subscribe to a single socket event. */
export function useSocketEvent(event, handler) {
  const { subscribe } = useSocket();
  useEffect(() => {
    const off = subscribe(event, handler);
    return off;
  }, [event, handler, subscribe]);
}
