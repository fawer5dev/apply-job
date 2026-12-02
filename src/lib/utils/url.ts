/**
 * URL cleanup for AI-extracted values.
 *
 * Gemini frequently returns profile URLs with extraction artifacts: leading
 * bullets ("• linkedin.com/in/user"), appended descriptions
 * ("linkedin.com/in/user – Perfil profesional"), several URLs joined in one
 * field ("github.com/user, linkedin.com/in/user") or plain non-URL text
 * ("Disponible a solicitud"). The create/update endpoints expect clean URLs,
 * so both the AI schemas and baseCVSchema normalize through this helper
 * before anything is persisted.
 */

// First URL-like token: optional protocol, at least one "label." plus a TLD,
// optional port and optional path. Unanchored on purpose so surrounding
// decoration is ignored; the path part stops at the first whitespace.
const URL_TOKEN = /(?:https?:\/\/)?(?:[\w-]+\.)+[\w-]{2,}(?::\d+)?(?:\/\S*)?/i;

// Punctuation that often trails an extracted URL ("See github.com/user.").
const TRAILING_PUNCTUATION = /[.,;:!?]+$/;

/**
 * Returns the first URL-like token in `value` without trailing punctuation,
 * or '' when nothing URL-like exists. Nullish input also becomes ''.
 */
export function sanitizeUrl(value: string | null | undefined): string {
  if (!value) return '';
  const match = value.match(URL_TOKEN);
  if (!match) return '';
  return match[0].replace(TRAILING_PUNCTUATION, '');
}
