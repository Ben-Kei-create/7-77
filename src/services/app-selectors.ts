import type { AppSnapshot, Post, ProfileStats, User } from "@/domain/models";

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

function sortNewestFirst(left: Post, right: Post): number {
  return (
    new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  );
}

function sortOldestFirst(left: Post, right: Post): number {
  return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
}
