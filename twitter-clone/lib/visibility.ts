// Tweets whose image shows people's faces (image.hasFaces) are hidden from
// everyone, so classmates' faces are never shown. The pictures stay in the
// database; set HIDE_FACE_IMAGES=false in .env.local to see them yourself.
export const hideFaceImages = process.env.HIDE_FACE_IMAGES !== "false";

// Add this to every MongoDB query that reads tweets
export const visibleTweets: Record<string, unknown> = hideFaceImages
  ? { "image.hasFaces": { $ne: true } }
  : {};
