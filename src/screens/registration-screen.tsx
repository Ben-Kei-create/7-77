"use client";

import { useState } from "react";
import { usePrototypeApp } from "@/state/prototype-app-context";

export function RegistrationScreen() {
  const { register, isMutating } = usePrototypeApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await register(email, password);
      setError(null);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Registration failed.",
      );
    }
  }

  return (
    <main className="entry-shell">
      <section className="auth-card">
        <div>
          <h1>7:77</h1>
          <p>
            Registration uses normal language once. After entry, the prototype
            switches into its number-world interface.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field-stack">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="field-stack">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="minimum 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button className="auth-button" type="submit" disabled={isMutating}>
            Enter 7:77
          </button>
        </form>

        {error ? <p className="auth-error">{error}</p> : null}

        <p className="auth-note">
          This prototype keeps data locally in your browser and generates a
          numeric username plus a colon-form numeric handle on entry.
        </p>
      </section>
    </main>
  );
}
