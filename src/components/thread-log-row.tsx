import Link from "next/link";
import { AppIcon } from "@/components/app-icon";
import type { ThreadLogEntry } from "@/services/app-selectors";
import {
  formatNumberWorldTimestamp,
  padNumericValue,
} from "@/services/time-format";

interface ThreadLogRowProps {
  entry: ThreadLogEntry;
  relayCount: number;
  hasRelayed: boolean;
  detailHref: string;
  onToggleRelay: () => void;
}

export function ThreadLogRow({
  entry,
  relayCount,
  hasRelayed,
  detailHref,
  onToggleRelay,
}: ThreadLogRowProps) {
  return (
    <article className="thread-log-row numeric-ui">
      <div className="thread-log-core">
        <span className="thread-log-anchor">
          {entry.rootPost?.id ?? entry.post.rootPostId ?? entry.post.id}
        </span>

        <span className="thread-log-handle">{entry.post.authorHandle}</span>

        <span className="thread-log-content">{entry.post.content}</span>

        <span className="thread-log-time">
          {formatNumberWorldTimestamp(entry.post.createdAt)}
        </span>
      </div>

      <div className="thread-log-actions">
        <span className="post-meta-chip">
          <AppIcon name="replies" />
          <span>{padNumericValue(entry.post.replyCount)}</span>
        </span>

        <span className="post-meta-chip">
          <AppIcon name="relay" />
          <span>{padNumericValue(relayCount)}</span>
        </span>

        <Link
          href={detailHref}
          className="post-action-button"
          aria-label="Open thread detail"
        >
          <AppIcon name="open" />
        </Link>

        <button
          type="button"
          className={`post-action-button ${hasRelayed ? "is-active" : ""}`}
          onClick={onToggleRelay}
          aria-label="Toggle relay"
        >
          <AppIcon name="relay" />
        </button>
      </div>
    </article>
  );
}
