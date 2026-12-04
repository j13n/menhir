import { tsx } from "../highlight";
import type { ComponentDoc } from "./types";

// `what` finishes "Renders the …".
const render = (what: string) => ({
  name: "render",
  type: "(props) => JSX.Element",
  description: `Renders the ${what}. Read once.`,
});

export const drawerDoc: ComponentDoc = {
  slug: "drawer",
  name: "Drawer",
  category: "Overlays",
  summary:
    "A modal panel that slides in from an edge of the screen and is swiped away, such as a sheet of filters on a phone.",
  description:
    "A modal panel at an edge of the screen that the user swipes away toward that edge, such as a sheet of filters or a menu on a phone. It is a Dialog whose Popup takes a side and a swipe: everything the Dialog page says holds, from the inert page to the backdrop press, and Root, Trigger, Title, Description and Close are Dialog's parts, so an app with both pays for them once. A drag toward the side, or a flick, closes it with the reason \"swipe\"; Menhir moves nothing itself, and your stylesheet places the panel by data-side and follows the pointer by --drawer-swipe-x and --drawer-swipe-y. Always render a visible Drawer.Close: a swipe must never be the only way to close (WCAG 2.5.7), and Escape and a press on the backdrop close it too. A drag that starts in a text field, in editable content, on selected text or in content that scrolls stays with what it started on. For a panel at an edge that needs no swipe, a Dialog with edge styling does it, without the swipe's bytes.",
  anatomy: tsx`<Drawer.Root>
  <Drawer.Trigger />
  <Drawer.Popup>
    <Drawer.Title />
    <Drawer.Description />
    <Drawer.Close />
  </Drawer.Popup>
</Drawer.Root>`,
  api: [
    {
      part: "Root",
      description:
        "Dialog's Root: holds the open state and renders no element. Every part has data-open or data-closed.",
      props: [
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the drawer is open, when controlled. Pair it with onOpenChange. A controlled drawer needs no Trigger: open it from any button of your own, and focus returns to that button.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description:
            "Whether the drawer is open at first, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean, details: { reason, event }) => void",
          description:
            'Called with the new value when the user opens or closes the drawer, and why: "trigger-press", "close-press", "escape-key", "outside-press" (the backdrop), "close-request" (such as the back gesture on Android) or "swipe", with the pointerup that ended it. A controlled drawer changes only if open does: keeping open true refuses a swipe, and the drawer goes back in place.',
        },
      ],
    },
    {
      part: "Trigger",
      description:
        '<button type="button" aria-haspopup="dialog"> that opens the drawer. Name it with its content. Its render function must render a <button>.',
      props: [render("trigger with your own button component")],
    },
    {
      part: "Popup",
      description:
        '<dialog>, opened with showModal(), with data-side. Named by the Title and described by the Description while they are rendered; without a Title, give it an aria-label. A swipe starts anywhere on it but in a text field, editable content, selected text or content that scrolls, even at its scroll edge, the Popup itself included: a drawer taller than the screen scrolls and is not swiped. A press that moves 5 px or less is still a click, whatever the threshold. While dragged it has data-swipe="move" and the distance toward its side in --drawer-swipe-x or --drawer-swipe-y, in px (the other stays 0, and a drag away from the side is 0). Let go short of the threshold, they are removed: animate it back with a transition. Swiped away, it has data-swipe="end" and data-swipe-direction, and keeps the distance through its exit animation, which starts where the pointer let go. Style the backdrop with ::backdrop. Its render function must render a <dialog>. While it plays an exit animation it has data-closed and is inert.',
      props: [
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left" | "start" | "end"',
          default: '"bottom"',
          description:
            "The edge it is at, and is swiped away toward, as data-side. start and end are the inline edges, read from the Popup's direction when a drag starts, so a right-to-left page swipes end to the left; data-side stays start or end, since the server does not know the direction. Place it with logical properties.",
        },
        {
          name: "swipeThreshold",
          type: "number",
          default: "50",
          description:
            "The distance in px a drag toward the side must pass to close it when let go. A flick, let go faster than about 0.5 px/ms toward the side, closes it at any distance.",
        },
        {
          name: "initialFocus",
          type: "HTMLElement | ((focused) => HTMLElement | null | undefined)",
          description:
            "Where focus goes once it has opened, instead of the browser's choice: the element with autofocus, else the first focusable one.",
        },
        {
          name: "returnFocus",
          type: "HTMLElement | ((focused) => HTMLElement | null | undefined)",
          description:
            "Where focus goes once it has closed, instead of the browser's choice: the element focused before it opened.",
        },
        render(
          "popup with your own component, which spreads its props onto a <dialog>",
        ),
      ],
    },
    {
      part: "Title",
      description:
        "<h2> that names the Popup. Takes your id, else a generated one.",
      props: [render("title with your own component")],
    },
    {
      part: "Description",
      description:
        "<p> that describes the Popup. Takes your id, else a generated one.",
      props: [render("description with your own component")],
    },
    {
      part: "Close",
      description:
        '<button type="button"> that closes the drawer, such as Done. Render one where it can be seen: it is the way to close for anyone who cannot swipe. Its render function must render a <button>.',
      props: [render("close button with your own button component")],
    },
  ],
  keyboard: [
    { keys: "Space", action: "On the Trigger, opens the drawer." },
    { keys: "Enter", action: "On the Trigger, opens the drawer." },
    {
      keys: "Tab",
      action:
        "Moves focus to the next element in the drawer, from the last back to the first.",
    },
    {
      keys: "Shift + Tab",
      action:
        "Moves focus to the previous element in the drawer, from the first to the last.",
    },
    { keys: "Escape", action: "Closes the drawer." },
  ],
  sections: [
    {
      id: "end",
      title: "At the end edge, right to left",
      text: 'side="end" puts the drawer at the inline end: the right in a left-to-right page, the left in a right-to-left one, read from the Popup\'s direction when a drag starts. Place it with logical properties, such as margin-inline. --drawer-swipe-x is a distance on the screen, negative toward the left, so the same translate follows the pointer in both directions; only the slide in and out needs to know where the end is, which :dir(rtl) tells it.',
    },
  ],
};
