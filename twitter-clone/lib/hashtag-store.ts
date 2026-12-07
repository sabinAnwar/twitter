// Keeping the hashtags table up to date (server only).
// Call it with the tags a tweet had before and has now:
//   new tweet  → updateHashtagCounts([], tags)
//   edit       → updateHashtagCounts(oldTags, newTags)
//   delete     → updateHashtagCounts(oldTags, [])
import { Hashtag } from "@/models/Hashtag";
import { makeSureDbIsReady } from "@/lib/db";

export async function updateHashtagCounts(before: string[], after: string[]) {
  const added = after.filter((tag) => !before.includes(tag));
  const removed = before.filter((tag) => !after.includes(tag));
  if (added.length === 0 && removed.length === 0) return;

  try {
    await makeSureDbIsReady();
    await Hashtag.bulkWrite([
      ...added.map((tag) => ({
        updateOne: { filter: { tag }, update: { $inc: { count: 1 } }, upsert: true },
      })),
      ...removed.map((tag) => ({
        updateOne: { filter: { tag }, update: { $inc: { count: -1 } } },
      })),
    ]);
    // A tag that no tweet uses any more leaves the table
    if (removed.length > 0) {
      await Hashtag.deleteMany({ tag: { $in: removed }, count: { $lte: 0 } });
    }
  } catch (error) {
    // The tweet itself is already saved; a wrong count is not worth a failed request
    console.error("updateHashtagCounts failed:", error);
  }
}

// The most used tags, for the "Trending" box
export async function readTrendingHashtags(limit = 10): Promise<{ tag: string; count: number }[]> {
  await makeSureDbIsReady();
  const docs = await Hashtag.find({ count: { $gt: 0 } })
    .sort({ count: -1, updatedAt: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => ({ tag: d.tag, count: d.count }));
}
