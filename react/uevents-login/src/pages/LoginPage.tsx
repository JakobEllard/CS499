import { useEffect, useState, type FormEvent } from "react";

const VERIFY_MESSAGES: Record<string, string> = {
  invalid: "That verification link is invalid. Try signing up again.",
  expired: "That verification link has expired. Sign up again to get a new one.",
};

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Show the result of clicking the emailed verification link.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("verified") === "1") {
      setNotice("Email verified. You can sign in now.");
    }
    const verify = params.get("verify");
    if (verify && VERIFY_MESSAGES[verify]) {
      setError(VERIFY_MESSAGES[verify]);
    }
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data: { message?: string } = await res.json().catch(() => ({}));
        throw new Error(data.message ?? "Invalid email or password.");
      }

      setNotice("Signed in successfully!");
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-sm">
        <h1 className="font-brand text-3xl font-semibold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-foreground/60">
          Sign in to your account to continue.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-foreground/20 bg-transparent px-3 py-2 text-sm outline-none transition focus:border-foreground/60 focus:ring-2 focus:ring-foreground/10"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-foreground/20 bg-transparent px-3 py-2 text-sm outline-none transition focus:border-foreground/60 focus:ring-2 focus:ring-foreground/10"
            />
          </div>

          {notice && (
            <p role="status" className="text-sm text-green-600">
              {notice}
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-foreground/60">
          Don't have an account?{" "}
          <a href="/signup" className="font-medium text-foreground underline">
            Sign up
          </a>
        </p>
      </div>
    </main>
  );
}
