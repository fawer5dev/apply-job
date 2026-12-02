/**
 * @jest-environment node
 */
import {
  atsEvaluationSchema,
  coverLetterResultSchema,
  generatedCVSchema,
  jobAnalysisSchema,
  parsedCVSchema,
} from '../schemas';

describe('generatedCVSchema', () => {
  it('accepts null optional sections and fills safe defaults', () => {
    const result = generatedCVSchema.parse({
      personalInfo: { name: 'Jane', email: 'jane@example.com', phone: null },
      summary: null,
      experience: null,
      education: null,
      skills: [{ category: 'Technical Skills', items: null }],
      projects: null,
      certifications: null,
      atsOptimizations: null,
    });

    expect(result.experience).toEqual([]);
    expect(result.skills[0].items).toEqual([]);
    expect(result.personalInfo.phone).toBeUndefined();
    expect(result.atsOptimizations.keywordsAdded).toEqual([]);
  });

  it('rejects structurally invalid output (non-object personalInfo)', () => {
    expect(() =>
      generatedCVSchema.parse({ personalInfo: 'Jane', experience: [] })
    ).toThrow();
  });

  it('rejects self-reported matchScore outside 0-100', () => {
    expect(() =>
      generatedCVSchema.parse({
        personalInfo: { name: 'Jane', email: '' },
        atsOptimizations: { matchScore: 250 },
      })
    ).toThrow();
  });
});

describe('atsEvaluationSchema', () => {
  it('requires a numeric score and rounds it', () => {
    const result = atsEvaluationSchema.parse({ score: 81.6, formatScore: 30 });
    expect(result.score).toBe(82);
    expect(result.keywordScore).toBe(0);
  });

  it('rejects a missing score', () => {
    expect(() => atsEvaluationSchema.parse({ formatScore: 30 })).toThrow();
  });
});

describe('parsedCVSchema with unreadable fields', () => {
  it('turns null required text (e.g. illegible date) into an empty string', () => {
    const result = generatedCVSchema.parse({
      personalInfo: { name: null, email: null },
      experience: [{ title: 'Engineer', company: null, startDate: null }],
    });
    expect(result.personalInfo.name).toBe('');
    expect(result.experience[0].startDate).toBe('');
    expect(result.experience[0].company).toBe('');
  });
});

describe('parsedCVSchema URL fields', () => {
  it('cleans extraction artifacts from profile URLs', () => {
    const result = parsedCVSchema.parse({
      personalInfo: {
        name: 'Jane',
        email: 'jane@example.com',
        linkedin: '• linkedin.com/in/jane – Perfil profesional',
        github: 'github.com/jane, linkedin.com/in/jane',
        website: 'Portfolio: www.jane.dev.',
      },
    });

    expect(result.personalInfo.linkedin).toBe('linkedin.com/in/jane');
    expect(result.personalInfo.github).toBe('github.com/jane');
    expect(result.personalInfo.website).toBe('www.jane.dev');
  });

  it('truncates URLs glued to other tokens by a space', () => {
    const result = parsedCVSchema.parse({
      personalInfo: {
        name: 'Jane',
        email: 'jane@example.com',
        linkedin: 'https://linkedin.com/in/Jane Doe',
      },
    });

    expect(result.personalInfo.linkedin).toBe('https://linkedin.com/in/Jane');
  });

  it('drops non-URL text so it never blocks saving', () => {
    const result = parsedCVSchema.parse({
      personalInfo: {
        name: 'Jane',
        email: 'jane@example.com',
        website: 'Disponible a solicitud',
      },
      projects: [{ name: 'App', url: null, technologies: [] }],
    });

    expect(result.personalInfo.website).toBeUndefined();
    expect(result.projects[0].url).toBeUndefined();
  });
});

describe('jobAnalysisSchema', () => {
  it('maps unknown seniority to a safe default', () => {
    const result = jobAnalysisSchema.parse({
      keywords: { technical: ['Go'] },
      seniorityLevel: 'wizard',
    });
    expect(result.seniorityLevel).toBe('mid');
    expect(result.keywords.soft).toEqual([]);
  });
});

describe('coverLetterResultSchema', () => {
  it('rejects a cover letter that is too short to be useful', () => {
    expect(() => coverLetterResultSchema.parse({ content: 'Hi team' })).toThrow();
  });
});
