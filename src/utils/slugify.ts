/**
 * Turns a name such as a tag or category into a URL path segment: lowercase, whitespace runs as `-`.
 *
 * Args:
 *   name: The display name.
 *
 * Returns:
 *   The slug, for example `"Series Two"` becomes `"series-two"`.
 */
export const slugify = (name: string): string => name.trim().toLowerCase().replace(/\s+/g, '-')
