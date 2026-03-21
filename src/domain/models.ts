export type UserId = string;
export type PostId = string;
export type RelayId = string;
export type ISODateTimeString = string;

export interface User {
  id: UserId;
  email: string;
  numericUsername: string;
  numericHandle: string;
  avatarSeed: string;
  createdAt: ISODateTimeString;
}

export interface Post {
  id: PostId;
  authorId: UserId;
  authorHandle: string;
  content: string;
  createdAt: ISODateTimeString;
  replyCount: number;
  parentPostId?: PostId;
  rootPostId?: PostId;
  depth: number;
}

export interface Relay {
  id: RelayId;
  userId: UserId;
  userHandle: string;
  postId: PostId;
  createdAt: ISODateTimeString;
}

export interface ProfileStats {
  postCount: number;
  replyCount: number;
  relayCount: number;
}

export interface AppSnapshot {
  version: number;
  users: User[];
  posts: Post[];
  relays: Relay[];
  sessionUserId: UserId | null;
  nextUserSerial: number;
  nextPostSerial: number;
  nextRelaySerial: number;
}
