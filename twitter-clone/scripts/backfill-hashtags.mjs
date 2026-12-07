// Fills in Tweet.hashtags for tweets written before hashtags existed, and
// rebuilds the hashtags table (counts) from all tweets. Safe to run again.
//   node --env-file=.env.local scripts/backfill-hashtags.mjs
import mongoose from "mongoose";
// Same parsing as the app (Node runs the TypeScript file directly)
import { extractHashtags } from "../lib/hashtags.ts";

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Run with --env-file=.env.local");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const tweets = db.collection("tweets");
const hashtags = db.collection("hashtags");

const counts = new Map();
let updated = 0;
for await (const tweet of tweets.find({}, { projection: { content: 1, hashtags: 1 } })) {
  const tags = extractHashtags(tweet.content ?? "");
  for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  if (JSON.stringify(tweet.hashtags ?? null) !== JSON.stringify(tags)) {
    await tweets.updateOne({ _id: tweet._id }, { $set: { hashtags: tags } });
    updated++;
  }
}

// Rebuild the counts: set the right number for every tag, remove unused tags
const now = new Date();
for (const [tag, count] of counts) {
  await hashtags.updateOne(
    { tag },
    { $set: { count, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true },
  );
}
const removed = await hashtags.deleteMany({ tag: { $nin: [...counts.keys()] } });

console.log(`tweets updated: ${updated}`);
console.log(`hashtags: ${counts.size} (removed ${removed.deletedCount} unused)`);
console.log([...counts].sort((a, b) => b[1] - a[1]).map(([t, c]) => `#${t} ${c}`).join(", "));
await mongoose.disconnect();
