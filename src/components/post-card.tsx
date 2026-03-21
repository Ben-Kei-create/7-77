import Link from "next/link";
import { AppIcon } from "@/components/app-icon";
import type { Post } from "@/domain/models";
import {
  formatNumberWorldTimestamp,
  padNumericValue,
} from "@/services/time-format";
import { AvatarDot } from "@/components/avatar-dot";

interface PostCardProps {
  post: Post;
  detailHref?: string;
  onSelectReplyTarget?: ((postId: string) => void) | undefined;
  isReplyTarget?: boolean;
  relayCount?: number;
  hasRelayed?: boolean;
  onToggleRelay?: (() => void) | undefined;
  relayTimestamp?: string;
}

export function PostCard({
  post,
  detailHref,
  onSelectReplyTarget,
  isReplyTarget = false,
  relayCount = 0,
  hasRelayed = false,
  onToggleRelay,
  relayTimestamp,
}: PostCardProps) {
  const depthOffset = post.depth > 0 ? Math.min(post.depth, 4) * 12 : 0;

  return (
    <article
      className={`post-card numeric-ui ${isReplyTarget ? "is-target" : ""}`}
      style={depthOffset > 0 ? { marginLeft: `${depthOffset}px` } : undefined}
    >
      <div className="post-avatar-column">
        <AvatarDot seed={post.authorHandle} />
        {post.depth > 0 ? <span className="post-thread-line" /> : null}
      </div>

      <div className="post-main">
        {relayTimestamp ? (
          <div className="post-signal-row">
            <span className="post-signal-chip">
              <AppIcon name="relay" />
              <span>{formatNumberWorldTimestamp(relayTimestamp)}</span>
            </span>
          </div>
        ) : null}

        <div className="post-header-row">
          <div className="post-author-meta">
            <span className="post-handle">{post.authorHandle}</span>
            <span className="post-time">
              {formatNumberWorldTimestamp(post.createdAt)}
            </span>
          </div>
        </div>

        <p className="post-content">{post.content}</p>

        <div className="post-footer-row">
          <div className="post-action-cluster">
            <span className="post-meta-chip">
              <AppIcon name="replies" />
              <span>{padNumericValue(post.replyCount)}</span>
            </span>

            <span className="post-meta-chip">
              <AppIcon name="relay" />
              <span>{padNumericValue(relayCount)}</span>
            </span>

            <span className="post-meta-chip">{post.id}</span>

            {detailHref ? (
              <Link
                href={detailHref}
                className="post-action-button"
                aria-label="Open post detail"
              >
                <AppIcon name="open" />
              </Link>
            ) : null}

            {onToggleRelay ? (
              <button
                type="button"
                className={`post-action-button ${hasRelayed ? "is-active" : ""}`}
                onClick={onToggleRelay}
                aria-label="Toggle relay"
              >
                <AppIcon name="relay" />
              </button>
            ) : null}

            {onSelectReplyTarget ? (
              <button
                type="button"
                className={`post-action-button ${
                  isReplyTarget ? "is-active" : ""
                }`}
                onClick={() => onSelectReplyTarget(post.id)}
                aria-label="Select reply target"
              >
                <AppIcon name="reply" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
