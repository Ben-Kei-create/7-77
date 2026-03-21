import type { AppSnapshot, Post, Relay, User } from "@/domain/models";
import type { AppRepository } from "@/repositories/interfaces";
import {
  buildUserId,
  generateNumericIdentity,
} from "@/services/identity-service";
import { validateNumberLanguageInput } from "@/validators/number-language";

export interface RegistrationInput {
  email: string;
  password: string;
}

export class Seven77AppService {
  constructor(private readonly repository: AppRepository) {}

  async loadState(): Promise<AppSnapshot> {
    return this.repository.load();
  }

  async register(input: RegistrationInput): Promise<AppSnapshot> {
    const email = input.email.trim().toLowerCase();
    const password = input.password.trim();

    if (!email.includes("@")) {
      throw new Error("Enter a valid email address.");
    }

    if (password.length < 6) {
      throw new Error("Use at least 6 characters for the prototype password.");
    }

    const snapshot = await this.repository.load();

    if (snapshot.users.some((user) => user.email.toLowerCase() === email)) {
      throw new Error("This email already entered 7:77.");
    }

    const identity = generateNumericIdentity(email, snapshot.users);
    const newUser: User = {
      id: buildUserId(snapshot.nextUserSerial),
      email,
      numericUsername: identity.numericUsername,
      numericHandle: identity.numericHandle,
      avatarSeed: identity.avatarSeed,
      createdAt: new Date().toISOString(),
    };

    const nextSnapshot: AppSnapshot = {
      ...snapshot,
      users: [newUser, ...snapshot.users],
      sessionUserId: newUser.id,
      nextUserSerial: snapshot.nextUserSerial + 1,
    };

    await this.repository.save(nextSnapshot);
    return nextSnapshot;
  }

  async createPost(
    authorId: string,
    content: string,
    parentPostId?: string,
  ): Promise<AppSnapshot> {
    const validation = validateNumberLanguageInput(content, {
      required: true,
      maxLength: 140,
    });

    if (!validation.valid) {
      throw new Error(validation.issues[0] ?? "Invalid number-language input.");
    }

    const snapshot = await this.repository.load();
    const author = snapshot.users.find((user) => user.id === authorId);

    if (!author) {
      throw new Error("Missing session user.");
    }

    const parentPost = parentPostId
      ? snapshot.posts.find((post) => post.id === parentPostId)
      : undefined;

    if (parentPostId && !parentPost) {
      throw new Error("Reply target does not exist.");
    }

    const newPost = buildPostRecord(
      snapshot,
      author,
      validation.normalized,
      parentPost,
    );
    const nextPosts = snapshot.posts.map((post) =>
      shouldIncrementReplyCount(post, parentPost)
        ? { ...post, replyCount: post.replyCount + 1 }
        : post,
    );

    const nextSnapshot: AppSnapshot = {
      ...snapshot,
      posts: [newPost, ...nextPosts],
      nextPostSerial: snapshot.nextPostSerial + 1,
    };

    await this.repository.save(nextSnapshot);
    return nextSnapshot;
  }

  async toggleRelay(userId: string, postId: string): Promise<AppSnapshot> {
    const snapshot = await this.repository.load();
    const user = snapshot.users.find((candidate) => candidate.id === userId);
    const post = snapshot.posts.find((candidate) => candidate.id === postId);

    if (!user) {
      throw new Error("Missing session user.");
    }

    if (!post) {
      throw new Error("Relay target does not exist.");
    }

    const existingRelay = snapshot.relays.find(
      (relay) => relay.userId === userId && relay.postId === postId,
    );

    const nextSnapshot: AppSnapshot = existingRelay
      ? {
          ...snapshot,
          relays: snapshot.relays.filter((relay) => relay.id !== existingRelay.id),
        }
      : {
          ...snapshot,
          relays: [
            buildRelayRecord(snapshot, user, postId),
            ...snapshot.relays,
          ],
          nextRelaySerial: snapshot.nextRelaySerial + 1,
        };

    await this.repository.save(nextSnapshot);
    return nextSnapshot;
  }
}

function buildPostRecord(
  snapshot: AppSnapshot,
  author: User,
  content: string,
  parentPost?: Post,
): Post {
  const id = String(snapshot.nextPostSerial);
  const rootPostId = parentPost ? parentPost.rootPostId ?? parentPost.id : undefined;
  const depth = parentPost ? parentPost.depth + 1 : 0;

  return {
    id,
    authorId: author.id,
    authorHandle: author.numericHandle,
    content,
    createdAt: new Date().toISOString(),
    replyCount: 0,
    parentPostId: parentPost?.id,
    rootPostId,
    depth,
  };
}

function buildRelayRecord(snapshot: AppSnapshot, user: User, postId: string): Relay {
  return {
    id: String(snapshot.nextRelaySerial),
    userId: user.id,
    userHandle: user.numericHandle,
    postId,
    createdAt: new Date().toISOString(),
  };
}

function shouldIncrementReplyCount(post: Post, parentPost?: Post) {
  if (!parentPost) {
    return false;
  }

  if (post.id === parentPost.id) {
    return true;
  }

  // The direct parent and the thread root both track replies so feed cards stay
  // useful while the tree model remains simple enough to port to mobile later.
  const rootPostId = parentPost.rootPostId ?? parentPost.id;

  return post.id === rootPostId && post.id !== parentPost.id;
}
