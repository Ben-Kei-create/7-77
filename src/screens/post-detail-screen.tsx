"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/app-icon";
import { Composer } from "@/components/composer";
import { LoadingSplash } from "@/components/loading-splash";
import { PostCard } from "@/components/post-card";
import { WorldRail } from "@/components/world-rail";
import { WorldSidebar } from "@/components/world-sidebar";
import {
  selectPostById,
  selectProfileStats,
  selectRelayState,
  selectRepliesForThread,
} from "@/services/app-selectors";
import { RegistrationScreen } from "@/screens/registration-screen";
import { usePrototypeApp } from "@/state/prototype-app-context";

export function PostDetailScreen({ postId }: { postId: string }) {
  const {
    snapshot,
    currentUser,
    isReady,
    createPost,
    refresh,
    isMutating,
    toggleRelay,
  } = usePrototypeApp();
  const [replyTargetId, setReplyTargetId] = useState(postId);

  useEffect(() => {
    setReplyTargetId(postId);
  }, [postId]);

  if (!isReady) {
    return <LoadingSplash />;
  }

  if (!currentUser) {
    return <RegistrationScreen />;
  }

  if (!snapshot) {
    return null;
  }

  const rootPost = selectPostById(snapshot, postId);

  if (!rootPost) {
    return (
      <main className="world-shell numeric-ui">
        <header className="world-header panel">
          <Link href="/" className="symbol-button" aria-label="Back to feed">
            <AppIcon name="back" />
          </Link>
        </header>

        <section className="section-panel panel">
          <div className="empty-block">0/0</div>
        </section>
      </main>
    );
  }

  const replyTarget = selectPostById(snapshot, replyTargetId) ?? rootPost;
  const replies = selectRepliesForThread(snapshot, rootPost.id);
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
          <Link href="/" className="symbol-button" aria-label="Back to feed">
            <AppIcon name="back" />
          </Link>

          <div className="timeline-title-stack timeline-title-stack-centered">
            <span className="brand-mark">{rootPost.authorHandle}</span>
            <span className="timeline-subcode">{rootPost.id}</span>
          </div>

          <span className="mini-code">{currentUser.numericHandle}</span>
        </header>

        <section className="post-list timeline-list">
          <PostCard
            post={rootPost}
            {...selectRelayState(snapshot, rootPost.id, currentUser.id)}
            onToggleRelay={() => void toggleRelay(rootPost.id)}
          />
        </section>

        <Composer
          avatarSeed={currentUser.avatarSeed}
          submitIcon="send"
          targetHandle={replyTarget.authorHandle}
          onClearTarget={
            replyTarget.id !== rootPost.id
              ? () => setReplyTargetId(rootPost.id)
              : undefined
          }
          onSubmit={async (content) => {
            await createPost(content, replyTarget.id);
            setReplyTargetId(rootPost.id);
          }}
          disabled={isMutating}
        />

        <section className="reply-thread timeline-list">
          {replies.length > 0 ? (
            replies.map((reply) => (
              <PostCard
                key={reply.id}
                post={reply}
                isReplyTarget={reply.id === replyTarget.id}
                onSelectReplyTarget={setReplyTargetId}
                {...selectRelayState(snapshot, reply.id, currentUser.id)}
                onToggleRelay={() => void toggleRelay(reply.id)}
              />
            ))
          ) : (
            <div className="timeline-empty">0/0</div>
          )}
        </section>
      </section>

      <WorldRail user={currentUser} stats={profileStats} focusCode={rootPost.id} />
    </main>
  );
}
