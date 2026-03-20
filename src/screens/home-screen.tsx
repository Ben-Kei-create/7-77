"use client";

import { FeedScreen } from "@/screens/feed-screen";
import { RegistrationScreen } from "@/screens/registration-screen";
import { usePrototypeApp } from "@/state/prototype-app-context";

export function HomeScreen() {
  const { currentUser, isReady } = usePrototypeApp();

  if (!isReady) {
    return <main className="loading-screen numeric-ui">7/7/7</main>;
  }

  if (!currentUser) {
    return <RegistrationScreen />;
  }

  return <FeedScreen />;
}
