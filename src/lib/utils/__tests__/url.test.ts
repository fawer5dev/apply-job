/**
 * @jest-environment node
 */
import { sanitizeUrl } from '../url';

describe('sanitizeUrl', () => {
  it('returns empty string for nullish or blank input', () => {
    expect(sanitizeUrl(null)).toBe('');
    expect(sanitizeUrl(undefined)).toBe('');
    expect(sanitizeUrl('')).toBe('');
    expect(sanitizeUrl('   ')).toBe('');
  });

  it('keeps clean URLs untouched, with or without protocol', () => {
    expect(sanitizeUrl('https://linkedin.com/in/fawer-vargas')).toBe(
      'https://linkedin.com/in/fawer-vargas'
    );
    expect(sanitizeUrl('linkedin.com/in/fawer-vargas')).toBe(
      'linkedin.com/in/fawer-vargas'
    );
    expect(sanitizeUrl('www.linkedin.com/in/fawer-vargas')).toBe(
      'www.linkedin.com/in/fawer-vargas'
    );
    expect(sanitizeUrl('fawer.dev')).toBe('fawer.dev');
  });

  it('extracts the URL from surrounding decoration', () => {
    expect(sanitizeUrl('• linkedin.com/in/fawer')).toBe(
      'linkedin.com/in/fawer'
    );
    expect(sanitizeUrl('Portfolio: fawer.dev')).toBe('fawer.dev');
    expect(
      sanitizeUrl('linkedin.com/in/fawer-vargas – Perfil profesional')
    ).toBe('linkedin.com/in/fawer-vargas');
  });

  it('keeps the first URL when several are joined', () => {
    expect(sanitizeUrl('github.com/fawer, linkedin.com/in/fawer')).toBe(
      'github.com/fawer'
    );
  });

  it('truncates at whitespace inside a glued URL', () => {
    expect(sanitizeUrl('https://linkedin.com/in/Fawer Vargas')).toBe(
      'https://linkedin.com/in/Fawer'
    );
  });

  it('strips trailing punctuation', () => {
    expect(sanitizeUrl('See github.com/fawer.')).toBe('github.com/fawer');
    expect(sanitizeUrl('https://example.com/path?q=1&x=2.')).toBe(
      'https://example.com/path?q=1&x=2'
    );
  });

  it('returns empty string for values with no URL-like token', () => {
    expect(sanitizeUrl('Disponible a solicitud')).toBe('');
    expect(sanitizeUrl('Caracas, Venezuela')).toBe('');
  });
});
