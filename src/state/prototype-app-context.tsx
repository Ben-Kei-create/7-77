"use client";

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useEffectEvent,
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
  refresh: () => Promise<void>;
}

const PrototypeAppContext = createContext<PrototypeAppContextValue | null>(null);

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

  const syncSnapshot = useEffectEvent(async () => {
    const nextSnapshot = await service.loadState();

    startTransition(() => {
      setSnapshot(nextSnapshot);
      setIsReady(true);
    });
  });

  useEffect(() => {
    void syncSnapshot();
  }, []);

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
