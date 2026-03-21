"use client";

import { LoadingSplash } from "@/components/loading-splash";
import { FeedScreen } from "@/screens/feed-screen";
import { RegistrationScreen } from "@/screens/registration-screen";
import { usePrototypeApp } from "@/state/prototype-app-context";

export function HomeScreen() {
  const { currentUser, isReady } = usePrototypeApp();

  if (!isReady) {
    return <LoadingSplash />;
  }

  if (!currentUser) {
    return <RegistrationScreen />;
  }

  return <FeedScreen />;
}
