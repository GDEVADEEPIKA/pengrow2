/**
 * Minimal className joiner (shadcn-compatible `cn` helper without extra deps).
 */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}
