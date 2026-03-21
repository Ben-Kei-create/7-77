"use client";

import Link from "next/link";
import { AppIcon } from "@/components/app-icon";
import { AvatarDot } from "@/components/avatar-dot";

interface WorldSidebarProps {
  avatarSeed: string;
  currentHandle: string;
  onRefresh: () => void;
}

export function WorldSidebar({
  avatarSeed,
  currentHandle,
  onRefresh,
}: WorldSidebarProps) {
  return (
    <aside className="world-sidebar numeric-ui">
      <div className="world-sidebar-sticky">
        <div className="world-sidebar-card panel">
          <Link href="/" className="world-sidebar-brand" aria-label="Open feed">
            7:77
          </Link>

          <nav className="world-nav-stack" aria-label="Primary navigation">
            <button
              type="button"
              className="symbol-button world-nav-button"
              onClick={onRefresh}
              aria-label="Refresh"
            >
              <AppIcon name="refresh" />
            </button>

            <Link
              href="/0"
              className="symbol-button world-nav-button"
              aria-label="Open profile"
            >
              <AppIcon name="profile" />
            </Link>
          </nav>

          <div className="world-sidebar-user">
            <AvatarDot seed={avatarSeed} />
            <span className="mini-code world-sidebar-handle">{currentHandle}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
