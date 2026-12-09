import { Dialog } from "../../../looks/bootstrap/components/dialog";
import styles from "./name-field.module.css";

export default function DialogExample() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Edit profile</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Header>
          <Dialog.Title>Edit profile</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Dialog.Description>
            Your name is shown on your posts.
          </Dialog.Description>
          <label class={styles.label}>
            Name
            <input name="name" value="Ada Lovelace" class={styles.control} />
          </label>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close variant="primary">Done</Dialog.Close>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
