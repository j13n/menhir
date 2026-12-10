import { Popover } from "../../../looks/bootstrap/components/popover";

export default function PopoverExample() {
  return (
    <Popover.Root>
      <Popover.Trigger>Notifications</Popover.Trigger>
      <Popover.Popup>
        <Popover.Title>Notifications</Popover.Title>
        <Popover.Body>
          <Popover.Description>You are all caught up.</Popover.Description>
        </Popover.Body>
        <Popover.Footer>
          <Popover.Close size="sm">Close</Popover.Close>
        </Popover.Footer>
      </Popover.Popup>
    </Popover.Root>
  );
}
