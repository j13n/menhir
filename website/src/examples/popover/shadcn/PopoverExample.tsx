import { Popover } from "../../../looks/shadcn/components/popover";

export default function PopoverExample() {
  return (
    <Popover.Root>
      <Popover.Trigger>Notifications</Popover.Trigger>
      <Popover.Popup>
        <Popover.Header>
          <Popover.Title>Notifications</Popover.Title>
          <Popover.Description>You are all caught up.</Popover.Description>
        </Popover.Header>
        <Popover.Footer>
          <Popover.Close size="sm">Close</Popover.Close>
        </Popover.Footer>
      </Popover.Popup>
    </Popover.Root>
  );
}
