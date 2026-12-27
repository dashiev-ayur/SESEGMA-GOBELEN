export function parseWidgetProps(
  attrs: Record<string, string>,
): Record<string, any> {
  const props: Record<string, any> = {};

  for (const [key, value] of Object.entries(attrs)) {
    const camelKey = key.replace(/-([a-z])/g, (_, char) => char.toUpperCase());

    // Булевы атрибуты без значения (например, <widget-demo disabled />)
    if (value === "") {
      props[camelKey] = true;
      continue;
    }

    try {
      props[camelKey] = JSON.parse(value);
    } catch {
      props[camelKey] = value;
    }
  }

  return props;
}
