/** Entrée passe au champ suivant du formulaire ; sur le dernier, elle l'envoie. */
export function nextField(event: KeyboardEvent) {
  const current = event.target;
  if (event.isComposing || !(current instanceof HTMLInputElement) || !current.form) return;
  const fields = [...current.form.querySelectorAll('input')];
  const next = fields[fields.indexOf(current) + 1];
  if (!next) return;
  event.preventDefault();
  next.focus();
}
