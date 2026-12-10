import { Badge } from "../../looks/shadcn/components/badge";
import { Button } from "../../looks/shadcn/components/button";

const unread = 3;

export default function MessagesButton() {
  return (
    <Button variant="outline" size="icon" class="relative">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 6h18v12H3zM3 7l9 6 9-6" />
      </svg>
      {/* The count is in the button's name, so the badge itself is hidden
          from a screen reader: it would only repeat the number. */}
      <span class="sr-only">Messages, {unread} unread</span>
      <Badge
        aria-hidden="true"
        class="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 py-0 tabular-nums"
      >
        {unread}
      </Badge>
    </Button>
  );
}
