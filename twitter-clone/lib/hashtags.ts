// Finding #hashtags in text. Used by the server (to save them) and by the

const HASHTAG = /(^|[^\p{L}\p{N}_&/])#([\p{L}\p{N}_]{1,50})/gu;
const HAS_LETTER = /\p{L}/u;

export type TextPart = { text: string; tag?: string };

// "Hi #NextJS fans" → [{text:"Hi "}, {text:"#NextJS", tag:"nextjs"}, {text:" fans"}]
export function splitHashtags(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(HASHTAG)) {
    const [, before, word] = match;
    if (!HAS_LETTER.test(word)) continue;
    const start = match.index + before.length; // where the "#" is
    if (start > last) parts.push({ text: text.slice(last, start) });
    parts.push({ text: `#${word}`, tag: word.toLowerCase() });
    last = start + word.length + 1;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

// All different tags in a text, lowercase: "#Next #next #React" → ["next", "react"]
export function extractHashtags(text: string): string[] {
  const tags = splitHashtags(text).flatMap((part) => (part.tag ? [part.tag] : []));
  return [...new Set(tags)];
}
