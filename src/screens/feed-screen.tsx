"use client";

import Link from "next/link";
import { Composer } from "@/components/composer";
import { PostCard } from "@/components/post-card";
import { WorldRail } from "@/components/world-rail";
import { WorldSidebar } from "@/components/world-sidebar";
import { usePrototypeApp } from "@/state/prototype-app-context";
import {
  selectProfileStats,
  selectRelayState,
  selectRootPosts,
} from "@/services/app-selectors";
import { padNumericValue } from "@/services/time-format";

export function FeedScreen() {
  const { snapshot, currentUser, createPost, refresh, isMutating, toggleRelay } =
    usePrototypeApp();

  if (!snapshot || !currentUser) {
    return null;
  }

  const rootPosts = selectRootPosts(snapshot);
  const profileStats = selectProfileStats(snapshot, currentUser.id);

  return (
    <main className="world-shell numeric-ui">
      <WorldSidebar
        avatarSeed={currentUser.avatarSeed}
        currentHandle={currentUser.numericHandle}
        onRefresh={() => void refresh()}
      />

      <section className="timeline-shell panel">
        <header className="world-header timeline-header">
          <div className="timeline-title-stack">
            <Link href="/" className="brand-mark">
              7:77
            </Link>
            <span className="timeline-subcode">
              {padNumericValue(rootPosts.length)}
            </span>
          </div>

          <span className="mini-code">{currentUser.numericHandle}</span>
        </header>

        <Composer
          avatarSeed={currentUser.avatarSeed}
          submitIcon="send"
          onSubmit={(content) => createPost(content)}
          disabled={isMutating}
        />

        <section className="post-list timeline-list">
          {rootPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              detailHref={`/${post.id}`}
              {...selectRelayState(snapshot, post.id, currentUser.id)}
              onToggleRelay={() => void toggleRelay(post.id)}
            />
          ))}
        </section>
      </section>

      <WorldRail user={currentUser} stats={profileStats} />
    </main>
  );
}
