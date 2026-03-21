import type {
  AppSnapshot,
  Post,
  ProfileStats,
  Relay,
  User,
} from "@/domain/models";

export interface RelayState {
  relayCount: number;
  hasRelayed: boolean;
}

export interface RelayedPostEntry {
  relay: Relay;
  post: Post;
}

export interface ThreadLogEntry {
  post: Post;
  rootPost: Post | null;
}

export function selectCurrentUser(snapshot: AppSnapshot): User | null {
  return (
    snapshot.users.find((user) => user.id === snapshot.sessionUserId) ?? null
  );
}

export function selectPostById(
  snapshot: AppSnapshot,
  postId: string,
): Post | null {
  return snapshot.posts.find((post) => post.id === postId) ?? null;
}

export function selectRootPosts(snapshot: AppSnapshot): Post[] {
  return snapshot.posts
    .filter((post) => !post.parentPostId)
    .sort(sortNewestFirst);
}

export function selectRepliesForThread(
  snapshot: AppSnapshot,
  rootPostId: string,
): Post[] {
  return snapshot.posts
    .filter((post) => post.rootPostId === rootPostId)
    .sort(sortOldestFirst);
}

export function selectProfileStats(
  snapshot: AppSnapshot,
  userId: string,
): ProfileStats {
  const authoredPosts = snapshot.posts.filter((post) => post.authorId === userId);

  return {
    postCount: authoredPosts.filter((post) => !post.parentPostId).length,
    replyCount: authoredPosts.filter((post) => post.parentPostId).length,
    relayCount: snapshot.relays.filter((relay) => relay.userId === userId).length,
  };
}

export function selectRootPostsByAuthor(
  snapshot: AppSnapshot,
  userId: string,
): Post[] {
  return snapshot.posts
    .filter((post) => post.authorId === userId && !post.parentPostId)
    .sort(sortNewestFirst);
}

export function selectRepliesByAuthor(
  snapshot: AppSnapshot,
  userId: string,
): Post[] {
  return snapshot.posts
    .filter((post) => post.authorId === userId && Boolean(post.parentPostId))
    .sort(sortNewestFirst);
}

export function selectRelayState(
  snapshot: AppSnapshot,
  postId: string,
  userId: string,
): RelayState {
  const relays = snapshot.relays.filter((relay) => relay.postId === postId);

  return {
    relayCount: relays.length,
    hasRelayed: relays.some((relay) => relay.userId === userId),
  };
}

export function selectRelayedPostsByUser(
  snapshot: AppSnapshot,
  userId: string,
): RelayedPostEntry[] {
  return snapshot.relays
    .filter((relay) => relay.userId === userId)
    .map((relay) => {
      const post = snapshot.posts.find((candidate) => candidate.id === relay.postId);

      return post ? { relay, post } : null;
    })
    .filter((entry): entry is RelayedPostEntry => entry !== null)
    .sort((left, right) => {
      return (
        new Date(right.relay.createdAt).getTime() -
        new Date(left.relay.createdAt).getTime()
      );
    });
}

export function selectThreadLogEntries(
  snapshot: AppSnapshot,
  userId: string,
): ThreadLogEntry[] {
  return snapshot.posts
    .filter((post) => {
      if (!post.parentPostId) {
        return false;
      }

      if (post.authorId === userId) {
        return true;
      }

      const rootPostId = post.rootPostId ?? post.parentPostId;
      const rootPost = snapshot.posts.find((candidate) => candidate.id === rootPostId);

      return rootPost?.authorId === userId;
    })
    .sort(sortNewestFirst)
    .map((post) => ({
      post,
      rootPost: snapshot.posts.find(
        (candidate) => candidate.id === (post.rootPostId ?? post.parentPostId),
      ) ?? null,
    }));
}

function sortNewestFirst(left: Post, right: Post): number {
  return (
    new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  );
}

function sortOldestFirst(left: Post, right: Post): number {
  return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
}
