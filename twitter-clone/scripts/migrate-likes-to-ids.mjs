// One-time migration: likedBy / dislikedBy used to store usernames,
// now they store user ids (ObjectIds). This converts the existing tweets.
//
// Usage (from the twitter-clone folder):
//   node --env-file=.env.local scripts/migrate-likes-to-ids.mjs
//
// Safe to run again: entries that already are ids are kept as they are.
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

const unknown = new Set();
function toIds(list = []) {
  const ids = [];
  for (const entry of list) {
    if (entry instanceof mongoose.mongo.ObjectId) {
      ids.push(entry); // already migrated
      continue;
    }
    const id = byName.get(entry) ?? byLowerName.get(String(entry).toLowerCase());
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
  const before = JSON.stringify([tweet.likedBy ?? [], tweet.dislikedBy ?? []]);
  const after = JSON.stringify([likedBy, dislikedBy]);
  if (before !== after) {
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
