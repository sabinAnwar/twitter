// Imports a folder of images into MongoDB as tweets (one tweet per image).
// The images are made smaller first (max 1600 px, JPEG), like uploads in the app.
//
// Usage (from the twitter-clone folder):
//   node --env-file=.env.local scripts/import-images.mjs "<folder>" <username>
//
// Text and the "hasFaces" flag come from scripts/slack-images.json.
// Images with hasFaces: true are hidden from everyone (see lib/visibility.ts).
// An image that is not in the JSON counts as "has faces", to be safe.
// Running it again doesn't add duplicates: it updates text and hasFaces instead.
// Images with "skip": true in the JSON are never imported.
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";

const [folder, username] = process.argv.slice(2);
if (!folder || !username) {
  console.error('Usage: node --env-file=.env.local scripts/import-images.mjs "<folder>" <username>');
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Did you pass --env-file=.env.local?");
  process.exit(1);
}

const IMAGE_FILE = /\.(png|jpe?g|webp|gif)$/i;
const captions = JSON.parse(
  await fs.readFile(new URL("./slack-images.json", import.meta.url), "utf8"),
);

// Find a date (and maybe a time) in names like
// "Bildschirmfoto vom 2026-10-08 20-51-34.png" or "Screenshot_20260916_205521.png"
function dateFromName(name) {
  const m =
    name.match(/(\d{4})-(\d{2})-(\d{2})(?:[ _](\d{2})-(\d{2})-(\d{2}))?/) ??
    name.match(/(\d{4})(\d{2})(\d{2})(?:_(\d{2})(\d{2})(\d{2}))?/);
  if (!m) return null;
  const [, y, mo, d, h = "12", mi = "00", s = "00"] = m;
  const date = new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function infoFor(file) {
  const entry = captions[file];
  return {
    text: entry?.text ?? "From our ReDI Slack #redi",
    hasFaces: entry?.hasFaces !== false, // unknown → treat as faces
  };
}

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const tweets = db.collection("tweets");

const user = await db.collection("users").findOne({ username });
if (!user) {
  console.error(`No user called "${username}". Register in the app first.`);
  await mongoose.disconnect();
  process.exit(1);
}

const files = (await fs.readdir(folder)).filter((f) => IMAGE_FILE.test(f)).sort();
let added = 0;
let updated = 0;

for (const file of files) {
  // "skip": true in the JSON → never import this image
  if (captions[file]?.skip) {
    console.log(`skip    ${file} (skip: true in slack-images.json)`);
    continue;
  }
  const { text, hasFaces } = infoFor(file);

  // importedFrom remembers the file name: already there → only update the text
  // (the author may have been changed by scripts/seed-community.mjs)
  const existing = await tweets.findOne({ importedFrom: file });
  if (existing) {
    await tweets.updateOne(
      { _id: existing._id },
      { $set: { content: text, "image.hasFaces": hasFaces, updatedAt: new Date() } },
    );
    updated++;
    console.log(`update  ${file}${hasFaces ? "  (faces → hidden)" : ""}`);
    continue;
  }

  const fullPath = path.join(folder, file);
  const { data, info } = await sharp(fullPath)
    .rotate() // respect the photo's orientation
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  await tweets.insertOne({
    content: text,
    author: username,
    upvotes: 0,
    downvotes: 0,
    likedBy: [],
    dislikedBy: [],
    image: { data, contentType: "image/jpeg", width: info.width, height: info.height, hasFaces },
    importedFrom: file,
    createdAt: dateFromName(file) ?? (await fs.stat(fullPath)).mtime,
    updatedAt: new Date(),
  });
  added++;
  console.log(`added   ${file} → ${info.width}x${info.height}, ${Math.round(data.length / 1024)} KB`);
}

console.log(`\nDone: ${added} added, ${updated} updated.`);
await mongoose.disconnect();
