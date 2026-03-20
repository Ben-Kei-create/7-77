import type { KeyValueStorageAdapter } from "@/repositories/interfaces";

const memoryStorage = new Map<string, string>();

const memoryAdapter: KeyValueStorageAdapter = {
  getItem(key) {
    return memoryStorage.get(key) ?? null;
  },
  setItem(key, value) {
    memoryStorage.set(key, value);
  },
  removeItem(key) {
    memoryStorage.delete(key);
  },
};

export function createBrowserStorageAdapter(): KeyValueStorageAdapter {
  if (typeof window === "undefined") {
    return memoryAdapter;
  }

  return {
    getItem(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return memoryAdapter.getItem(key);
      }
    },
    setItem(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        memoryAdapter.setItem(key, value);
      }
    },
    removeItem(key) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        memoryAdapter.removeItem(key);
      }
    },
  };
}
