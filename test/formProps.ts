/**
 * Shared controlled-field props builder for the form contract
 * tests (#979 final tranche): each value plus its
 * `on<Field>Change` noop, and a bare `onSubmit`.
 */
const noop = (): void => {
  /* noop */
};

export function mkFormProps(
  values: Record<string, string>,
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  const props: Record<string, unknown> = { onSubmit: noop, ...extra };
  for (const [field, value] of Object.entries(values)) {
    props[field] = value;
    props[`on${field.charAt(0).toUpperCase()}${field.slice(1)}Change`] = noop;
  }
  return props;
}
