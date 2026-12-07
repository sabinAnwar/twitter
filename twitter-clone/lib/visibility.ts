// Tweets whose image shows people's faces (image.hasFaces) are hidden from.
export const hideFaceImages = process.env.HIDE_FACE_IMAGES !== "false";

// Add this to every MongoDB query that reads tweets
export const visibleTweets: Record<string, unknown> = hideFaceImages
  ? { "image.hasFaces": { $ne: true } }
  : {};
