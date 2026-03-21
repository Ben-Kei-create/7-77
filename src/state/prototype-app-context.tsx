"use client";

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
} from "react";
import type { AppSnapshot, User } from "@/domain/models";
import { createLocalAppRepository } from "@/repositories/local-app-repository";
import { createBrowserStorageAdapter } from "@/repositories/storage";
import { selectCurrentUser } from "@/services/app-selectors";
import { Seven77AppService } from "@/services/app-service";

interface PrototypeAppContextValue {
  snapshot: AppSnapshot | null;
  currentUser: User | null;
  isReady: boolean;
  isMutating: boolean;
  register: (email: string, password: string) => Promise<void>;
  createPost: (content: string, parentPostId?: string) => Promise<void>;
  toggleRelay: (postId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const PrototypeAppContext = createContext<PrototypeAppContextValue | null>(null);
const BOOT_SPLASH_MIN_MS = 820;

function delay(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function PrototypeAppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [service] = useState(
    () =>
      new Seven77AppService(
        createLocalAppRepository(createBrowserStorageAdapter()),
      ),
  );
  const [snapshot, setSnapshot] = useState<AppSnapshot | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function initialize() {
      const [nextSnapshot] = await Promise.all([
        service.loadState(),
        delay(BOOT_SPLASH_MIN_MS),
      ]);

      if (!isMounted) {
        return;
      }

      startTransition(() => {
        setSnapshot(nextSnapshot);
        setIsReady(true);
      });
    }

    void initialize();

    return () => {
      isMounted = false;
    };
  }, [service]);

  async function commit(task: () => Promise<AppSnapshot>) {
    setIsMutating(true);

    try {
      const nextSnapshot = await task();

      startTransition(() => {
        setSnapshot(nextSnapshot);
        setIsReady(true);
      });
    } finally {
      startTransition(() => {
        setIsMutating(false);
      });
    }
  }

  const currentUser = snapshot ? selectCurrentUser(snapshot) : null;

  return (
    <PrototypeAppContext.Provider
      value={{
        snapshot,
        currentUser,
        isReady,
        isMutating,
        register: async (email: string, password: string) => {
          await commit(() => service.register({ email, password }));
        },
        createPost: async (content: string, parentPostId?: string) => {
          if (!currentUser) {
            throw new Error("Missing current user.");
          }

          await commit(() =>
            service.createPost(currentUser.id, content, parentPostId),
          );
        },
        toggleRelay: async (postId: string) => {
          if (!currentUser) {
            throw new Error("Missing current user.");
          }

          await commit(() => service.toggleRelay(currentUser.id, postId));
        },
        refresh: async () => {
          await commit(() => service.loadState());
        },
      }}
    >
      {children}
    </PrototypeAppContext.Provider>
  );
}

export function usePrototypeApp() {
  const context = useContext(PrototypeAppContext);

  if (!context) {
    throw new Error("Prototype app context is not available.");
  }

  return context;
}
