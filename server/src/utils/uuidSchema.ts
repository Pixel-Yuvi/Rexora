import { z } from 'zod';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Accepts any hyphenated UUID, on zod 3 and zod 4 alike.
 *
 * `z.string().uuid()` checks the version and variant nibbles on zod 4, so it
 * rejects identifiers that zod 3 accepted. A fixed pattern keeps the same
 * behaviour on both major versions.
 */
export function uuidString(message = 'Must be a valid UUID') {
  return z.string().regex(UUID_PATTERN, message);
}
