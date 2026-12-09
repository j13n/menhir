import { Dialog } from "../../../looks/shadcn/components/dialog";

export default function DialogExample() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Edit profile</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Header>
          <Dialog.Title>Edit profile</Dialog.Title>
          <Dialog.Description>
            Your name is shown on your posts.
          </Dialog.Description>
        </Dialog.Header>
        <label class="grid gap-3 text-sm leading-none font-medium">
          Name
          <input
            name="name"
            value="Ada Lovelace"
            class="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base font-normal shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm dark:bg-input/30 motion-reduce:transition-none"
          />
        </label>
        <Dialog.Footer>
          <Dialog.Close variant="primary">Done</Dialog.Close>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
