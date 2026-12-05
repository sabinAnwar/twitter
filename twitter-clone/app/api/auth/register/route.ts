// app/api/auth/register/route.ts
import bcrypt from "bcryptjs";
import { setAuthCookie } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { signToken } from "@/lib/jwt";
import { User } from "@/models/User";

export async function POST(request: Request) {
  // "unknown" = we don't trust what the client sent, we check it first
  const { username, password }: { username?: unknown; password?: unknown } =
    await request.json();

  // The typeof checks also protect against NoSQL injection: without them a client
  // could send { "username": { "$ne": null } } and smuggle in a query operator.
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return Response.json(
      {
        error: "A username and a password of at least 8 characters are required",
      },
      { status: 400 },
    );
  }

  await makeSureDbIsReady();
  // Check first, so we answer 409 even if the unique index wasn't built yet.
  // (The unique index + the 11000 check below still catch two requests at once.)
  // The collation makes "Sabin" and "sabin" count as the same name.
  const taken = await User.findOne({ username: username.trim() })
    .collation({ locale: "en", strength: 2 })
    .select("_id");
  if (taken) {
    return Response.json({ error: "Username already taken" }, { status: 409 });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, passwordHash });

    // Log the new user in right away
    const token = signToken({
      id: user._id.toString(),
      username: user.username,
    });
    await setAuthCookie(token);

    return Response.json(
      { user: { username: user.username } },
      { status: 201 },
    );
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      // 11000 = MongoDB "duplicate key" (the unique username)
      return Response.json(
        { error: "Username already taken" },
        { status: 409 },
      );
    }
    if (error instanceof Error && error.name === "ValidationError") {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ error: "Could not create user" }, { status: 500 });
  }
}
