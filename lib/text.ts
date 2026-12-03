import messages from "@/messages/en.json";

/** Fills `{name}` placeholders in a message. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match));
}

/** A region's name, or its id when the app does not know it. */
export function regionName(id: string): string {
  return (messages.regions as Record<string, string>)[id] ?? id;
}
