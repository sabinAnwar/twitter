// One-time migration: likedBy / dislikedBy used to store usernames,
// now they store user ids (ObjectIds). This converts the existing tweets.
//
// Usage (from the twitter-clone folder):
//   node --env-file=.env.local scripts/migrate-likes-to-ids.mjs
//
// Safe to run again: entries that already are ids are kept as they are.
// Also repairs ids that were saved as text ("6b14..."), which happens when an
// old dev server with the old schema is still running.
// Names that belong to no user any more are dropped (and listed).
import mongoose from "mongoose";

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Did you pass --env-file=.env.local?");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const tweets = db.collection("tweets");

// username → _id (exact names; a lower-case lookup as a fallback)
const users = await db.collection("users").find({}, { projection: { username: 1 } }).toArray();
const byName = new Map(users.map((u) => [u.username, u._id]));
const byLowerName = new Map(users.map((u) => [u.username.toLowerCase(), u._id]));
const byIdText = new Map(users.map((u) => [u._id.toString(), u._id]));

const unknown = new Set();
function toIds(list = []) {
  const ids = [];
  for (const entry of list) {
    if (entry instanceof mongoose.mongo.ObjectId) {
      ids.push(entry); // already migrated
      continue;
    }
    // a user id saved as text ("6b14...") instead of an ObjectId, or a username
    const id =
      byIdText.get(String(entry)) ?? byName.get(entry) ?? byLowerName.get(String(entry).toLowerCase());
    if (id) ids.push(id);
    else unknown.add(entry);
  }
  // no duplicates (e.g. "sabin" and "Sabin" were two different accounts, that's fine)
  return [...new Map(ids.map((id) => [id.toString(), id])).values()];
}

let changed = 0;
for await (const tweet of tweets.find({}, { projection: { likedBy: 1, dislikedBy: 1 } })) {
  const likedBy = toIds(tweet.likedBy);
  const dislikedBy = toIds(tweet.dislikedBy);
  // update when anything was not a real ObjectId yet (a text id looks the same
  // as an ObjectId when printed, so compare the types, not just the text)
  const isId = (x) => x instanceof mongoose.mongo.ObjectId;
  const old = [...(tweet.likedBy ?? []), ...(tweet.dislikedBy ?? [])];
  const needsUpdate =
    !old.every(isId) ||
    likedBy.length !== (tweet.likedBy ?? []).length ||
    dislikedBy.length !== (tweet.dislikedBy ?? []).length;
  if (needsUpdate) {
    await tweets.updateOne({ _id: tweet._id }, { $set: { likedBy, dislikedBy } });
    changed++;
  }
}

console.log(`Done: ${changed} tweet(s) converted to user ids.`);
if (unknown.size) console.log(`Dropped names without a user: ${[...unknown].join(", ")}`);

// The cached feed (Redis) still has the old format → forget it
if (process.env.REDIS_URL) {
  try {
    const { default: Redis } = await import("ioredis");
    const redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 1, connectTimeout: 2000 });
    await redis.del("tweets:feed:public", "tweets:feed:all");
    redis.disconnect();
    console.log("Redis feed cache cleared.");
  } catch {
    console.log("Redis not reachable, the cache expires on its own within 60 s.");
  }
}

await mongoose.disconnect();
