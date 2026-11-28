"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Session } from "../../domain/types";
import { readStoredSession, writeStoredSession } from "../../lib/session";

type SessionContextValue = {
  session: Session | null;
  hydrated: boolean;
  setSession: (session: Session | null) => void;
  logout: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setSessionState(readStoredSession());
      setHydrated(true);
    });
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      hydrated,
      setSession(nextSession) {
        writeStoredSession(nextSession);
        setSessionState(nextSession);
      },
      logout() {
        writeStoredSession(null);
        setSessionState(null);
      },
    }),
    [hydrated, session],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used within SessionProvider");
  return context;
}
