"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/app-icon";
import { Composer } from "@/components/composer";
import { PostCard } from "@/components/post-card";
import {
  selectPostById,
  selectRepliesForThread,
} from "@/services/app-selectors";
import { RegistrationScreen } from "@/screens/registration-screen";
import { usePrototypeApp } from "@/state/prototype-app-context";

export function PostDetailScreen({ postId }: { postId: string }) {
  const { snapshot, currentUser, isReady, createPost, refresh, isMutating } =
    usePrototypeApp();
  const [replyTargetId, setReplyTargetId] = useState(postId);

  useEffect(() => {
    setReplyTargetId(postId);
  }, [postId]);

  if (!isReady) {
    return <main className="loading-screen numeric-ui">7/7/7</main>;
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

  return (
    <main className="world-shell numeric-ui">
      <header className="world-header panel">
        <Link href="/" className="symbol-button" aria-label="Back to feed">
          <AppIcon name="back" />
        </Link>

        <div className="world-header-right">
          <span className="mini-code">{rootPost.id}</span>

          <button
            type="button"
            className="symbol-button"
            onClick={() => void refresh()}
            aria-label="Refresh thread"
          >
            <AppIcon name="refresh" />
          </button>

          <Link href="/0" className="symbol-button" aria-label="Open profile">
            <AppIcon name="profile" />
          </Link>
        </div>
      </header>

      <section className="post-list">
        <PostCard post={rootPost} />
      </section>

      <Composer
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

      <section className="reply-thread">
        {replies.length > 0 ? (
          replies.map((reply) => (
            <PostCard
              key={reply.id}
              post={reply}
              isReplyTarget={reply.id === replyTarget.id}
              onSelectReplyTarget={setReplyTargetId}
            />
          ))
        ) : (
          <div className="section-panel panel">
            <div className="empty-block">0/0</div>
          </div>
        )}
      </section>
    </main>
  );
}
