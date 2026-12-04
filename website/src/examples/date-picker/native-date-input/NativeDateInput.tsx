export default function NativeDateInput() {
  return (
    <label>
      Due date{" "}
      <input
        type="date"
        name="due"
        min="2026-01-01"
        max="2026-12-31"
        required
      />
    </label>
  );
}
