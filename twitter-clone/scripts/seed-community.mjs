// Makes the app feel alive: creates made-up classmate accounts, gives the
// imported Slack tweets to them (authors come from scripts/slack-images.json),
// and adds likes, a few dislikes and the comments listed in that file.
//
// Usage (from the twitter-clone folder, after scripts/import-images.mjs):
//   node --env-file=.env.local scripts/seed-community.mjs
// (likedBy / dislikedBy store user ids; run migrate-likes-to-ids.mjs once
// if your database still has names in there)
//
// - The classmates are invented names, not real people. They get a random
//   password nobody knows, so they can't be used to log in.
// - Everything it creates is marked `seeded: true`, so running it again
//   replaces its own likes/comments instead of adding more, and real likes
//   and comments from real users are never touched.
import fs from "node:fs/promises";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Did you pass --env-file=.env.local?");
  process.exit(1);
}

const CLASSMATES = [
  "devdreamer",
  "semicolon_sam",
  "react_rita",
  "coffee_coder",
  "bugbuster",
  "nullpointer",
  "mongo_mo",
  "pixelpanda",
  "css_wizard",
  "async_amy",
];

const captions = JSON.parse(
  await fs.readFile(new URL("./slack-images.json", import.meta.url), "utf8"),
);

// Same input → same "random" numbers, so every run gives the same result
function randomFor(text) {
  let seed = [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(list, count, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const users = db.collection("users");
const tweets = db.collection("tweets");
const comments = db.collection("comments");

// 1. Classmate accounts
let created = 0;
for (const username of CLASSMATES) {
  if (await users.findOne({ username })) continue;
  const unusablePassword = crypto.randomBytes(24).toString("hex"); // never shown, never stored
  await users.insertOne({
    username,
    passwordHash: await bcrypt.hash(unusablePassword, 10),
    seeded: true,
    createdAt: new Date("2026-09-15T18:00:00Z"),
    updatedAt: new Date(),
  });
  created++;
}
console.log(`classmates: ${created} created, ${CLASSMATES.length - created} already there`);

// The real "Sabin" account also likes and comments
const everyone = [...CLASSMATES, "Sabin"];

// likedBy / dislikedBy store user ids → look up the id of every name
const idOf = new Map(
  (await users.find({ username: { $in: everyone } }, { projection: { username: 1 } }).toArray()).map(
    (u) => [u.username, u._id],
  ),
);

// 2. Authors, likes, dislikes and comments for every imported tweet
let likesTotal = 0;
let commentsTotal = 0;
for (const [file, entry] of Object.entries(captions)) {
  if (entry.skip) continue;
  const tweet = await tweets.findOne({ importedFrom: file });
  if (!tweet) {
    console.log(`missing ${file} (run import-images.mjs first)`);
    continue;
  }

  const author = entry.author ?? tweet.author;
  const random = randomFor(file);
  const others = everyone.filter((name) => name !== author);

  // Kahoot wins get the most love
  const isWin = /Kahoot 🥇/.test(entry.text ?? "");
  const likeCount = isWin ? 8 + Math.floor(random() * 3) : 3 + Math.floor(random() * 5);
  const likers = pick(others, likeCount, random);
  const dislikers = random() < 0.25 ? pick(others.filter((n) => !likers.includes(n)), 1, random) : [];

  // keep likes from real users, replace the seeded ones
  const seeded = new Set([...idOf.values()].map(String));
  const realLikes = (tweet.likedBy ?? []).filter((id) => !seeded.has(String(id)));
  const realDislikes = (tweet.dislikedBy ?? []).filter((id) => !seeded.has(String(id)));
  const ids = (names) => names.map((name) => idOf.get(name)).filter(Boolean);

  await tweets.updateOne(
    { _id: tweet._id },
    {
      $set: {
        author,
        likedBy: [...realLikes, ...ids(likers)],
        dislikedBy: [...realDislikes, ...ids(dislikers)],
        updatedAt: new Date(),
      },
    },
  );
  likesTotal += likers.length;

  // comments: remove the old seeded ones, add the ones from the JSON
  await comments.deleteMany({ tweetId: tweet._id, seeded: true });
  const list = entry.comments ?? [];
  if (list.length > 0) {
    await comments.insertMany(
      list.map(([commentAuthor, content], i) => {
        const at = new Date(tweet.createdAt.getTime() + (i + 1) * (7 + Math.floor(random() * 40)) * 60_000);
        return { tweetId: tweet._id, author: commentAuthor, content, seeded: true, createdAt: at, updatedAt: at };
      }),
    );
  }
  commentsTotal += list.length;
  console.log(`${author.padEnd(14)} ${String(likers.length).padStart(2)} likes  ${list.length} comments  ${file}`);
}

console.log(`\nDone: ${likesTotal} likes, ${commentsTotal} comments.`);

// 3. The feed is cached in Redis (if configured) → forget the old version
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
