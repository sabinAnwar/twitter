// app/components/Avatar.tsx
import { avatarColor } from "@/lib/format";

const SIZES = {
  sm: "h-8 w-8 text-sm",
  md: "h-11 w-11 text-base",
  lg: "h-24 w-24 text-4xl",
};

// A coloured circle with the first letter of the username
export default function Avatar({
  username,
  size = "md",
}: {
  username: string;
  size?: keyof typeof SIZES;
}) {
  return (
    <div
      aria-hidden
      className={`${SIZES[size]} flex shrink-0 select-none items-center justify-center rounded-full bg-linear-to-br font-semibold text-white ${avatarColor(username)}`}
    >
      {username.charAt(0).toUpperCase() || "?"}
    </div>
  );
}
