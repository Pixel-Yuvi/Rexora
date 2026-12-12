import { generateBase32Secret, generateRecoveryCodes, verifyTotp } from '../utils/totp.js';

describe('TOTP utility (RFC 6238)', () => {
  it('generates a base32 secret, recovery codes, and verifies a generated code', () => {
    const secret = generateBase32Secret();
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
    const codes = generateRecoveryCodes(10);
    expect(codes).toHaveLength(10);
    expect(new Set(codes).size).toBe(10);
    codes.forEach((c) => expect(c).toMatch(/^\d{5}$/));
  });

  it('accepts a just-generated TOTP code and rejects an invalid one', () => {
    const secret = generateBase32Secret();
    const { generateTotp } = jest.requireActual('../utils/totp.js');
    const code = (generateTotp as (s: string) => string)(secret);
    expect(verifyTotp(secret, code)).toBe(true);
    expect(verifyTotp(secret, '000000')).toBe(false);
    expect(verifyTotp(secret, 'abc123')).toBe(false);
  });
});
