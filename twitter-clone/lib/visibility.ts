// Tweets whose image shows people's faces (image.hasFaces) are hidden in
// production, so classmates' faces are not public. In development you see everything.
// Override with HIDE_FACE_IMAGES=true or HIDE_FACE_IMAGES=false in .env.local.
const setting = process.env.HIDE_FACE_IMAGES;

export const hideFaceImages =
  setting === "true" || (setting !== "false" && process.env.NODE_ENV === "production");

// Add this to every MongoDB query that reads tweets
export const visibleTweets: Record<string, unknown> = hideFaceImages
  ? { "image.hasFaces": { $ne: true } }
  : {};
