/**
 * Lightweight password strength scorer.
 * Derives a score 0–4 and textual feedback without external dependencies.
 * Heuristics: length, character classes (lower, upper, digit, symbol),
 * repeated characters, and dictionary checks using a tiny built-in set.
 * Score 4 = sufficiently strong for Rexora’s auth use-cases.
 */
export interface PasswordStrengthResult {
  score: number         // 0 = very weak → 4 = strong
  feedback: string[]    // human‑readable hints (may be empty)
}

/**
 * Core scoring function. Pure (no RandOM, no network).
 * Callers should display `result.feedback[i]` beside the bar for
 * each non‑zero entry.
 */
export function passwordStrength(password: string): PasswordStrengthResult {
  const feedback: string[] = [];

  // --- length ---
  const len = password.length;
  if (len >= 12) {
    feedback.push('Long enough');
  } else if (len >= 8) {
    feedback.push('Consider 12+ characters');
  } else if (len >= 6) {
    feedback.push('Minimum 6 characters');
  } else {
    feedback.push('Too short (min 6)');
  }

  // --- character classes ---
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  const classes = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  if (classes >= 3) {
    feedback.push('Mixed character types');
  } else if (classes >= 1) {
    feedback.push('Add more character types');
  }

  // --- repeated characters ---
  const repeats = password.match(/(.)\1\1/);
  if (repeats) {
    feedback.push('Avoid repeated characters');
  }

  // --- simple dictionary guard (tiny set, no external deps) ---
  const simplePasswords = ['123456', 'password', 'admin', 'root', 'rexora', 'rexora123'];
  if (simplePasswords.includes(password.toLowerCase())) {
    feedback.push('Avoid common passwords');
  }

  // --- score computation ---
  // Base: +1 per required class present, +1 for length ≥ 12, –1 per repeat,
  // –2 for common password. Clamp 0–4.
  let score = 0;
  if (hasLower) score++;
  if (hasUpper) score++;
  if (hasDigit) score++;
  if (hasSymbol) score++;
  if (len >= 12) score++;
  if (repeats) score--;
  if (simplePasswords.includes(password.toLowerCase())) score -= 2;
  score = Math.max(0, Math.min(4, score));

  return { score, feedback };
}

/**
 * Convenience: return only the score (used by UI bars that just need a number).
 */
export function passwordScore(password: string): number {
  return passwordStrength(password).score;
}
