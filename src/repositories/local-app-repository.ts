import type { AppSnapshot } from "@/domain/models";
import type {
  AppRepository,
  KeyValueStorageAdapter,
} from "@/repositories/interfaces";
import { buildSeedSnapshot } from "@/services/seed-data";

const STORAGE_KEY = "7:77.prototype.v1";

export class LocalAppRepository implements AppRepository {
  constructor(private readonly storage: KeyValueStorageAdapter) {}

  async load(): Promise<AppSnapshot> {
    const rawValue = this.storage.getItem(STORAGE_KEY);

    if (!rawValue) {
      const seedSnapshot = buildSeedSnapshot();
      await this.save(seedSnapshot);
      return seedSnapshot;
    }

    try {
      const parsedSnapshot = JSON.parse(rawValue) as Partial<AppSnapshot>;
      return normalizeSnapshot(parsedSnapshot);
    } catch {
      const seedSnapshot = buildSeedSnapshot();
      await this.save(seedSnapshot);
      return seedSnapshot;
    }
  }

  async save(snapshot: AppSnapshot): Promise<void> {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }
}

export function createLocalAppRepository(storage: KeyValueStorageAdapter) {
  return new LocalAppRepository(storage);
}

function normalizeSnapshot(snapshot: Partial<AppSnapshot>): AppSnapshot {
  const seedSnapshot = buildSeedSnapshot();

  return {
    version: typeof snapshot.version === "number" ? snapshot.version : 2,
    users: Array.isArray(snapshot.users) ? snapshot.users : seedSnapshot.users,
    posts: Array.isArray(snapshot.posts)
      ? snapshot.posts.map((post) => ({
          ...post,
          depth: typeof post.depth === "number" ? post.depth : 0,
        }))
      : seedSnapshot.posts,
    relays: Array.isArray(snapshot.relays)
      ? snapshot.relays.map((relay) => ({
          ...relay,
          userHandle:
            typeof relay.userHandle === "string" ? relay.userHandle : "0:0",
        }))
      : seedSnapshot.relays,
    sessionUserId:
      typeof snapshot.sessionUserId === "string" || snapshot.sessionUserId === null
        ? snapshot.sessionUserId
        : seedSnapshot.sessionUserId,
    nextUserSerial:
      typeof snapshot.nextUserSerial === "number"
        ? snapshot.nextUserSerial
        : seedSnapshot.nextUserSerial,
    nextPostSerial:
      typeof snapshot.nextPostSerial === "number"
        ? snapshot.nextPostSerial
        : seedSnapshot.nextPostSerial,
    nextRelaySerial:
      typeof snapshot.nextRelaySerial === "number"
        ? snapshot.nextRelaySerial
        : seedSnapshot.nextRelaySerial,
  };
}
