"use client";

import Link from "next/link";
import { AppIcon } from "@/components/app-icon";
import { AvatarDot } from "@/components/avatar-dot";
import { LoadingSplash } from "@/components/loading-splash";
import { PostCard } from "@/components/post-card";
import { ThreadLogRow } from "@/components/thread-log-row";
import { WorldRail } from "@/components/world-rail";
import { WorldSidebar } from "@/components/world-sidebar";
import {
  selectProfileStats,
  selectRelayState,
  selectRelayedPostsByUser,
  selectRepliesByAuthor,
  selectRootPostsByAuthor,
  selectThreadLogEntries,
} from "@/services/app-selectors";
import {
  formatNumberWorldTimestamp,
  padNumericValue,
} from "@/services/time-format";
import { RegistrationScreen } from "@/screens/registration-screen";
import { usePrototypeApp } from "@/state/prototype-app-context";

export function ProfileScreen() {
  const { snapshot, currentUser, isReady, refresh, toggleRelay } =
    usePrototypeApp();

  if (!isReady) {
    return <LoadingSplash />;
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
  const relayedPosts = selectRelayedPostsByUser(snapshot, currentUser.id);
  const threadLogEntries = selectThreadLogEntries(snapshot, currentUser.id);

  return (
    <main className="world-shell numeric-ui">
      <WorldSidebar
        avatarSeed={currentUser.avatarSeed}
        currentHandle={currentUser.numericHandle}
        onRefresh={() => void refresh()}
      />

      <section className="timeline-shell panel">
        <header className="world-header timeline-header">
          <Link href="/" className="symbol-button" aria-label="Back to feed">
            <AppIcon name="back" />
          </Link>

          <div className="timeline-title-stack timeline-title-stack-centered">
            <span className="brand-mark">{currentUser.numericHandle}</span>
            <span className="timeline-subcode">
              {padNumericValue(
                rootPosts.length + replies.length + relayedPosts.length,
              )}
            </span>
          </div>

          <span className="mini-code">{currentUser.numericUsername}</span>
        </header>

        <section className="profile-hero">
          <div className="profile-banner" />

          <div className="profile-hero-body">
            <div className="profile-hero-top">
              <div className="profile-avatar-large">
                <AvatarDot seed={currentUser.avatarSeed} />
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

                <div className="stat-block">
                  <span className="stat-icon" aria-hidden="true">
                    <AppIcon name="relay" />
                  </span>
                  <strong>{padNumericValue(profileStats.relayCount)}</strong>
                </div>
              </div>
            </div>

            <div className="profile-hero-meta">
              <strong>{currentUser.numericHandle}</strong>
              <span>{currentUser.numericUsername}</span>
              <span>{formatNumberWorldTimestamp(currentUser.createdAt)}</span>
            </div>
          </div>
        </section>

        <section className="section-panel timeline-section">
          <div className="timeline-section-head">
            <span className="section-code" aria-hidden="true">
              <AppIcon name="posts" />
            </span>
            <span className="mini-code">{padNumericValue(rootPosts.length)}</span>
          </div>

          <div className="section-list timeline-list">
            {rootPosts.length > 0 ? (
              rootPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  detailHref={`/${post.id}`}
                  {...selectRelayState(snapshot, post.id, currentUser.id)}
                  onToggleRelay={() => void toggleRelay(post.id)}
                />
              ))
            ) : (
              <div className="timeline-empty">0/0</div>
            )}
          </div>
        </section>

        <section className="section-panel timeline-section">
          <div className="timeline-section-head">
            <span className="section-code" aria-hidden="true">
              <AppIcon name="relay" />
            </span>
            <span className="mini-code">
              {padNumericValue(relayedPosts.length)}
            </span>
          </div>

          <div className="section-list timeline-list">
            {relayedPosts.length > 0 ? (
              relayedPosts.map((entry) => (
                <PostCard
                  key={entry.relay.id}
                  post={entry.post}
                  detailHref={`/${entry.post.rootPostId ?? entry.post.id}`}
                  relayTimestamp={entry.relay.createdAt}
                  {...selectRelayState(snapshot, entry.post.id, currentUser.id)}
                  onToggleRelay={() => void toggleRelay(entry.post.id)}
                />
              ))
            ) : (
              <div className="timeline-empty">0/0</div>
            )}
          </div>
        </section>

        <section className="section-panel timeline-section">
          <div className="timeline-section-head">
            <span className="section-code" aria-hidden="true">
              <AppIcon name="replies" />
            </span>
            <span className="mini-code">
              {padNumericValue(threadLogEntries.length)}
            </span>
          </div>

          <div className="thread-log-list">
            {threadLogEntries.length > 0 ? (
              threadLogEntries.map((entry) => (
                <ThreadLogRow
                  key={entry.post.id}
                  entry={entry}
                  detailHref={`/${entry.rootPost?.id ?? entry.post.rootPostId ?? entry.post.id}`}
                  {...selectRelayState(snapshot, entry.post.id, currentUser.id)}
                  onToggleRelay={() => void toggleRelay(entry.post.id)}
                />
              ))
            ) : (
              <div className="timeline-empty">0/0</div>
            )}
          </div>
        </section>
      </section>

      <WorldRail
        user={currentUser}
        stats={profileStats}
        focusCode={currentUser.numericHandle}
      />
    </main>
  );
}
