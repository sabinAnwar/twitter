// app/components/Avatar.tsx
// A round avatar with the first letter of the username.
// The same username always gets the same colour.

const COLORS = ["#1d72d8", "#7c4dce", "#14917a", "#d9682b", "#c2416b", "#0f8fb3", "#5f8a1c"];

function colorFor(username: string): string {
  let hash = 0;
  for (const char of username) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return COLORS[hash % COLORS.length];
}

export default function Avatar({ username, size = 40 }: { username: string; size?: number }) {
  return (
    <div
      aria-hidden
      className="flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        backgroundColor: colorFor(username),
      }}
    >
      {username.charAt(0).toUpperCase() || "?"}
    </div>
  );
}
