import { promises as fs } from "fs";
import path from "path";

// Temporary file-based store. Swap the body of read()/write() (or the whole
// module) for a real database later; the rest of the app only uses the
// exports below.

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  verified: boolean;
  verifyTokenHash: string | null;
  verifyExpires: number | null;
  createdAt: number;
};

const FILE = path.join(process.cwd(), "data", "users.json");

let queue: Promise<void> = Promise.resolve();

async function read(): Promise<User[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as User[];
  } catch {
    return [];
  }
}

async function write(users: User[]): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(users, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

/** Serialized read-modify-write so concurrent requests don't clobber each other. */
export function mutate<T>(
  fn: (users: User[]) => T | Promise<T>,
): Promise<T> {
  const run = queue.then(async () => {
    const users = await read();
    const result = await fn(users);
    await write(users);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function findByEmail(email: string): Promise<User | undefined> {
  const users = await read();
  return users.find((u) => u.email === email);
}
