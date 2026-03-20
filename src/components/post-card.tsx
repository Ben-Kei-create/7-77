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
}

export function PostCard({
  post,
  detailHref,
  onSelectReplyTarget,
  isReplyTarget = false,
}: PostCardProps) {
  return (
    <article
      className={`post-card numeric-ui ${isReplyTarget ? "is-target" : ""}`}
      style={
        post.depth > 0
          ? { marginLeft: `${Math.min(post.depth, 4) * 16}px` }
          : undefined
      }
    >
      <div className="post-header-row">
        <div className="post-author-row">
          <AvatarDot seed={post.authorHandle} />

          <div className="post-author-meta">
            <span className="post-handle">{post.authorHandle}</span>
            <span className="post-time">
              {formatNumberWorldTimestamp(post.createdAt)}
            </span>
          </div>
        </div>

        <div className="post-actions">
          {detailHref ? (
            <Link
              href={detailHref}
              className="symbol-button"
              aria-label="Open post detail"
            >
              <AppIcon name="open" />
            </Link>
          ) : null}

          {onSelectReplyTarget ? (
            <button
              type="button"
              className="symbol-button"
              onClick={() => onSelectReplyTarget(post.id)}
              aria-label="Select reply target"
            >
              <AppIcon name="reply" />
            </button>
          ) : null}
        </div>
      </div>

      <p className="post-content">{post.content}</p>

      <div className="post-footer-row">
        <span>{padNumericValue(post.replyCount)}</span>
        <span>{post.id}</span>
      </div>
    </article>
  );
}
