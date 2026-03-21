import type { AppSnapshot, Post, Relay, User } from "@/domain/models";

const seedUsers: User[] = [
  {
    id: "100001",
    email: "777204@777.204",
    numericUsername: "777204",
    numericHandle: "777:204",
    avatarSeed: "04",
    createdAt: "2026-03-20T05:07:00.000Z",
  },
  {
    id: "100002",
    email: "404021@404.021",
    numericUsername: "404021",
    numericHandle: "404:021",
    avatarSeed: "21",
    createdAt: "2026-03-20T05:21:00.000Z",
  },
  {
    id: "100003",
    email: "210077@210.077",
    numericUsername: "210077",
    numericHandle: "210:077",
    avatarSeed: "77",
    createdAt: "2026-03-20T05:35:00.000Z",
  },
];

const seedPosts: Post[] = [
  {
    id: "700001",
    authorId: "100001",
    authorHandle: "777:204",
    content: "7:77",
    createdAt: "2026-03-20T06:07:00.000Z",
    replyCount: 3,
    depth: 0,
  },
  {
    id: "700002",
    authorId: "100002",
    authorHandle: "404:021",
    content: "404-21",
    createdAt: "2026-03-20T06:21:00.000Z",
    replyCount: 1,
    depth: 0,
  },
  {
    id: "700003",
    authorId: "100003",
    authorHandle: "210:077",
    content: "0/0",
    createdAt: "2026-03-20T06:35:00.000Z",
    replyCount: 0,
    depth: 0,
  },
  {
    id: "700101",
    authorId: "100002",
    authorHandle: "404:021",
    content: "7/7:1",
    createdAt: "2026-03-20T06:40:00.000Z",
    replyCount: 1,
    parentPostId: "700001",
    rootPostId: "700001",
    depth: 1,
  },
  {
    id: "700102",
    authorId: "100003",
    authorHandle: "210:077",
    content: "7:1:7:14",
    createdAt: "2026-03-20T06:43:00.000Z",
    replyCount: 0,
    parentPostId: "700001",
    rootPostId: "700001",
    depth: 1,
  },
  {
    id: "700103",
    authorId: "100001",
    authorHandle: "777:204",
    content: "0/3",
    createdAt: "2026-03-20T06:49:00.000Z",
    replyCount: 0,
    parentPostId: "700101",
    rootPostId: "700001",
    depth: 2,
  },
  {
    id: "700104",
    authorId: "100001",
    authorHandle: "777:204",
    content: "7.7",
    createdAt: "2026-03-20T06:57:00.000Z",
    replyCount: 0,
    parentPostId: "700002",
    rootPostId: "700002",
    depth: 1,
  },
];

const seedRelays: Relay[] = [
  {
    id: "900001",
    userId: "100001",
    userHandle: "777:204",
    postId: "700002",
    createdAt: "2026-03-20T07:04:00.000Z",
  },
  {
    id: "900002",
    userId: "100003",
    userHandle: "210:077",
    postId: "700001",
    createdAt: "2026-03-20T07:11:00.000Z",
  },
];

export function buildSeedSnapshot(): AppSnapshot {
  // Seed data keeps the prototype useful immediately while the persistence
  // interface stays swappable for a real API or native storage later.
  return {
    version: 2,
    users: seedUsers.map((user) => ({ ...user })),
    posts: seedPosts.map((post) => ({ ...post })),
    relays: seedRelays.map((relay) => ({ ...relay })),
    sessionUserId: null,
    nextUserSerial: 100004,
    nextPostSerial: 700105,
    nextRelaySerial: 900003,
  };
}
