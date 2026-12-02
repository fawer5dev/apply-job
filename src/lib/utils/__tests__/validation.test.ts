/**
 * @jest-environment node
 */
import { baseCVSchema } from '../validation';

const validCV = {
  title: 'My CV',
  personalInfo: {
    name: 'Fawer Vargas',
    email: 'fawer@example.com',
  },
};

describe('baseCVSchema URL fields (AI extraction artifacts)', () => {
  it('saves CVs whose profile URLs carry extraction artifacts', () => {
    const result = baseCVSchema.parse({
      ...validCV,
      personalInfo: {
        ...validCV.personalInfo,
        linkedin: '• linkedin.com/in/fawer-vargas – Perfil profesional',
        github: 'github.com/fawer, linkedin.com/in/fawer',
        website: 'Portfolio: fawer.dev',
      },
    });

    expect(result.personalInfo.linkedin).toBe(
      'linkedin.com/in/fawer-vargas'
    );
    expect(result.personalInfo.github).toBe('github.com/fawer');
    expect(result.personalInfo.website).toBe('fawer.dev');
  });

  it('keeps clean protocol-less URLs untouched', () => {
    const result = baseCVSchema.parse({
      ...validCV,
      personalInfo: {
        ...validCV.personalInfo,
        linkedin: 'linkedin.com/in/fawer-vargas',
      },
    });

    expect(result.personalInfo.linkedin).toBe(
      'linkedin.com/in/fawer-vargas'
    );
  });

  it('reports the exact field when a value has no URL at all', () => {
    const result = baseCVSchema.safeParse({
      ...validCV,
      personalInfo: {
        ...validCV.personalInfo,
        website: 'Disponible a solicitud',
      },
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find(
        (i) => i.message === 'Invalid url'
      );
      expect(issue?.path).toEqual(['personalInfo', 'website']);
    }
  });

  it('accepts empty and nullish URL fields', () => {
    const result = baseCVSchema.parse({
      ...validCV,
      personalInfo: {
        ...validCV.personalInfo,
        linkedin: null,
        github: undefined,
        website: '   ',
      },
    });

    expect(result.personalInfo.linkedin).toBe('');
    expect(result.personalInfo.github).toBe('');
    expect(result.personalInfo.website).toBe('');
  });

  it('sanitizes URLs inside projects and certifications', () => {
    const result = baseCVSchema.parse({
      ...validCV,
      projects: [{ name: 'App', url: 'Código: github.com/fawer/app.' }],
      certifications: [
        {
          name: 'AWS',
          issuer: 'Amazon',
          date: '2024',
          url: 'aws.amazon.com/verify',
        },
      ],
    });

    expect(result.projects[0].url).toBe('github.com/fawer/app');
    expect(result.certifications[0].url).toBe('aws.amazon.com/verify');
  });
});
