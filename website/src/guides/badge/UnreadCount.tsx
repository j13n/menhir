import { createSignal } from "solid-js";

import { Badge } from "../../looks/shadcn/components/badge";
import { Button } from "../../looks/shadcn/components/button";

export default function UnreadCount() {
  const [unread, setUnread] = createSignal(2);
  return (
    <div class="flex items-center gap-3 text-sm font-medium">
      Inbox
      {/* Rendered from the start, at zero too: a status that is added
          together with its text is not announced. */}
      <Badge role="status" variant="secondary" class="tabular-nums">
        {unread()}
        <span class="sr-only"> unread messages</span>
      </Badge>
      <Button variant="outline" onClick={() => setUnread((count) => count + 1)}>
        Receive a message
      </Button>
    </div>
  );
}
