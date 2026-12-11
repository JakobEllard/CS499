import { config } from "dotenv";
config({ path: ".env.local" });

import { randomUUID } from "crypto";
import express from "express";
import { sendVerificationEmail } from "./lib/brevo";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  VERIFY_TTL_MS,
  hashPassword,
  hashToken,
  isValidEmail,
  newVerifyToken,
  normalizeEmail,
  signSession,
  verifyPassword,
} from "./lib/auth";
import { findByEmail, mutate } from "./lib/users";

const app = express();
app.use(express.json());

// Public URL of the frontend. In dev that's the Vite server, which proxies
// /api to this server, so verification links work through it.
const appUrl = () => process.env.APP_URL ?? "http://localhost:5173";

// ---- sign up: create (or refresh) an unverified user and email the link ----
app.post("/api/signup", async (req, res) => {
  const body = (req.body ?? {}) as { email?: string; password?: string };
  const email = normalizeEmail(body.email ?? "");
  const password = body.password ?? "";

  if (!isValidEmail(email)) {
    res.status(400).json({ message: "Enter a valid email." });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ message: "Password must be at least 8 characters." });
    return;
  }

  const { token, hash } = newVerifyToken();

  const result = await mutate((users) => {
    const existing = users.find((u) => u.email === email);
    if (existing?.verified) return "exists" as const;

    if (existing) {
      // Unverified account: let them retry (new password + fresh link).
      existing.passwordHash = hashPassword(password);
      existing.verifyTokenHash = hash;
      existing.verifyExpires = Date.now() + VERIFY_TTL_MS;
    } else {
      users.push({
        id: randomUUID(),
        email,
        passwordHash: hashPassword(password),
        verified: false,
        verifyTokenHash: hash,
        verifyExpires: Date.now() + VERIFY_TTL_MS,
        createdAt: Date.now(),
      });
    }
    return "ok" as const;
  });

  if (result === "exists") {
    res.status(409).json({ message: "An account with that email already exists." });
    return;
  }

  try {
    await sendVerificationEmail(email, `${appUrl()}/api/verify?token=${token}`);
  } catch (err) {
    console.error(err);
    res
      .status(502)
      .json({ message: "Couldn't send the verification email. Try again shortly." });
    return;
  }

  res.json({ ok: true });
});

// ---- verify: the link from the email lands here ----
app.get("/api/verify", async (req, res) => {
  const token = typeof req.query.token === "string" ? req.query.token : "";
  if (!token) {
    res.redirect(`${appUrl()}/login?verify=invalid`);
    return;
  }

  const hash = hashToken(token);

  const status = await mutate((users) => {
    const user = users.find((u) => u.verifyTokenHash === hash);
    if (!user) return "invalid" as const;
    if (!user.verifyExpires || user.verifyExpires < Date.now()) {
      return "expired" as const;
    }
    user.verified = true;
    user.verifyTokenHash = null;
    user.verifyExpires = null;
    return "ok" as const;
  });

  res.redirect(
    `${appUrl()}/login?${status === "ok" ? "verified=1" : `verify=${status}`}`,
  );
});

// ---- login: password check, verified-only, sets the session cookie ----
app.post("/api/login", async (req, res) => {
  const body = (req.body ?? {}) as { email?: string; password?: string };
  const email = normalizeEmail(body.email ?? "");
  const password = body.password ?? "";

  const user = await findByEmail(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: "Invalid email or password." });
    return;
  }

  if (!user.verified) {
    res.status(403).json({
      message: "Please verify your email first. Check your inbox for the link.",
    });
    return;
  }

  res.cookie(SESSION_COOKIE, signSession(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE * 1000, // Express wants milliseconds
  });
  res.json({ ok: true });
});

const PORT = Number(process.env.PORT ?? 3001);
app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
