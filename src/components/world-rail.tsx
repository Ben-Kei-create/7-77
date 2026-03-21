import { AppIcon } from "@/components/app-icon";
import { AvatarDot } from "@/components/avatar-dot";
import type { ProfileStats, User } from "@/domain/models";
import {
  formatNumberWorldTimestamp,
  padNumericValue,
} from "@/services/time-format";

interface WorldRailProps {
  user: User;
  stats: ProfileStats;
  focusCode?: string;
}

export function WorldRail({ user, stats, focusCode }: WorldRailProps) {
  return (
    <aside className="world-rail numeric-ui">
      <div className="world-rail-sticky">
        <section className="rail-card panel">
          <div className="rail-identity">
            <AvatarDot seed={user.avatarSeed} />

            <div className="rail-meta">
              <strong>{user.numericHandle}</strong>
              <span>{user.numericUsername}</span>
              <span>{formatNumberWorldTimestamp(user.createdAt)}</span>
            </div>
          </div>

          <div className="rail-stats">
            <div className="stat-block rail-stat-block">
              <span className="stat-icon" aria-hidden="true">
                <AppIcon name="posts" />
              </span>
              <strong>{padNumericValue(stats.postCount)}</strong>
            </div>

            <div className="stat-block rail-stat-block">
              <span className="stat-icon" aria-hidden="true">
                <AppIcon name="replies" />
              </span>
              <strong>{padNumericValue(stats.replyCount)}</strong>
            </div>

            <div className="stat-block rail-stat-block">
              <span className="stat-icon" aria-hidden="true">
                <AppIcon name="relay" />
              </span>
              <strong>{padNumericValue(stats.relayCount)}</strong>
            </div>
          </div>

          {focusCode ? (
            <div className="rail-focus">
              <span className="mini-code">{focusCode}</span>
            </div>
          ) : null}
        </section>
      </div>
    </aside>
  );
}
