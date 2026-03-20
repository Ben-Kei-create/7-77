"use client";

import Link from "next/link";
import { AppIcon } from "@/components/app-icon";
import { AvatarDot } from "@/components/avatar-dot";
import { Composer } from "@/components/composer";
import { PostCard } from "@/components/post-card";
import { usePrototypeApp } from "@/state/prototype-app-context";
import { selectRootPosts } from "@/services/app-selectors";
import { formatNumberWorldTimestamp } from "@/services/time-format";

export function FeedScreen() {
  const { snapshot, currentUser, createPost, refresh, isMutating } =
    usePrototypeApp();

  if (!snapshot || !currentUser) {
    return null;
  }

  const rootPosts = selectRootPosts(snapshot);

  return (
    <main className="world-shell numeric-ui">
      <header className="world-header panel">
        <Link href="/" className="brand-mark">
          7:77
        </Link>

        <div className="world-header-right">
          <span className="mini-code">{currentUser.numericHandle}</span>

          <button
            type="button"
            className="symbol-button"
            onClick={() => void refresh()}
            aria-label="Refresh feed"
          >
            <AppIcon name="refresh" />
          </button>

          <Link href="/0" className="symbol-button" aria-label="Open profile">
            <AppIcon name="profile" />
          </Link>
        </div>
      </header>

      <section className="identity-panel panel">
        <div className="identity-inline">
          <AvatarDot seed={currentUser.avatarSeed} />

          <div className="identity-stack">
            <span>{currentUser.numericHandle}</span>
            <span>{formatNumberWorldTimestamp(currentUser.createdAt)}</span>
          </div>
        </div>

        <Composer
          submitIcon="send"
          onSubmit={(content) => createPost(content)}
          disabled={isMutating}
        />
      </section>

      <section className="post-list">
        {rootPosts.map((post) => (
          <PostCard key={post.id} post={post} detailHref={`/${post.id}`} />
        ))}
      </section>
    </main>
  );
}
