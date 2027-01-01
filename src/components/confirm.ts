export function confirmAction(
  message: string,
  confirmLabel = "Delete",
  destructive = true,
): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "surface-card confirm-dialog";
    const text = document.createElement("p");
    text.textContent = message;
    const form = document.createElement("form");
    form.method = "dialog";
    form.className = "mt-6 flex justify-end gap-2";
    const buttons = [
      ["cancel", "Cancel", "bg-muted text-foreground"],
      ["ok", confirmLabel, destructive ? "bg-absent text-white" : "bg-foreground text-white"],
    ] as const;
    for (const [value, label, style] of buttons) {
      const button = document.createElement("button");
      button.value = value;
      button.textContent = label;
      button.className = `pressable h-12 rounded-full px-6 text-sm font-semibold ${style}`;
      form.append(button);
    }
    dialog.append(text, form);
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "ok");
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
