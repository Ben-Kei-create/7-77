"use client";

import Link from "next/link";
import { AppIcon } from "@/components/app-icon";
import { AvatarDot } from "@/components/avatar-dot";
import { PostCard } from "@/components/post-card";
import {
  selectProfileStats,
  selectRepliesByAuthor,
  selectRootPostsByAuthor,
} from "@/services/app-selectors";
import {
  formatNumberWorldTimestamp,
  padNumericValue,
} from "@/services/time-format";
import { RegistrationScreen } from "@/screens/registration-screen";
import { usePrototypeApp } from "@/state/prototype-app-context";

export function ProfileScreen() {
  const { snapshot, currentUser, isReady, refresh } = usePrototypeApp();

  if (!isReady) {
    return <main className="loading-screen numeric-ui">7/7/7</main>;
  }

  if (!currentUser) {
    return <RegistrationScreen />;
  }

  if (!snapshot) {
    return null;
  }

  const profileStats = selectProfileStats(snapshot, currentUser.id);
  const rootPosts = selectRootPostsByAuthor(snapshot, currentUser.id);
  const replies = selectRepliesByAuthor(snapshot, currentUser.id);

  return (
    <main className="world-shell numeric-ui">
      <header className="world-header panel">
        <Link href="/" className="symbol-button" aria-label="Back to feed">
          <AppIcon name="back" />
        </Link>

        <div className="world-header-right">
          <button
            type="button"
            className="symbol-button"
            onClick={() => void refresh()}
            aria-label="Refresh profile"
          >
            <AppIcon name="refresh" />
          </button>

          <span className="icon-pill" aria-hidden="true">
            <AppIcon name="profile" />
          </span>
        </div>
      </header>

      <section className="profile-header panel">
        <div className="identity-inline">
          <AvatarDot seed={currentUser.avatarSeed} />

          <div className="identity-stack">
            <span>{currentUser.numericHandle}</span>
            <span>{currentUser.numericUsername}</span>
            <span>{formatNumberWorldTimestamp(currentUser.createdAt)}</span>
          </div>
        </div>

        <div className="profile-grid">
          <div className="stat-block">
            <span className="stat-icon" aria-hidden="true">
              <AppIcon name="posts" />
            </span>
            <strong>{padNumericValue(profileStats.postCount)}</strong>
          </div>

          <div className="stat-block">
            <span className="stat-icon" aria-hidden="true">
              <AppIcon name="replies" />
            </span>
            <strong>{padNumericValue(profileStats.replyCount)}</strong>
          </div>
        </div>
      </section>

      <section className="section-panel panel">
        <div className="section-code" aria-hidden="true">
          <AppIcon name="posts" />
        </div>

        <div className="section-list">
          {rootPosts.length > 0 ? (
            rootPosts.map((post) => (
              <PostCard key={post.id} post={post} detailHref={`/${post.id}`} />
            ))
          ) : (
            <div className="empty-block">0/0</div>
          )}
        </div>
      </section>

      <section className="section-panel panel">
        <div className="section-code" aria-hidden="true">
          <AppIcon name="replies" />
        </div>

        <div className="section-list">
          {replies.length > 0 ? (
            replies.map((reply) => (
              <PostCard
                key={reply.id}
                post={reply}
                detailHref={`/${reply.rootPostId ?? reply.id}`}
              />
            ))
          ) : (
            <div className="empty-block">0/0</div>
          )}
        </div>
      </section>
    </main>
  );
}
