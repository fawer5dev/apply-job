'use client';

import { useState } from 'react';
import type { CV, Experience, Education, SkillCategory } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Loader2, Plus, Trash2 } from 'lucide-react';

interface ApplicationCVEditorProps {
  initialData: CV;
  onSubmit: (data: CV) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  t: (key: string) => string;
}

const emptyExperience: Experience = {
  title: '',
  company: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  achievements: [''],
};

const emptyEducation: Education = {
  degree: '',
  institution: '',
  location: '',
  graduationDate: '',
  gpa: '',
  description: '',
};

const emptySkillCategory: SkillCategory = {
  category: '',
  items: [''],
};

export function ApplicationCVEditor({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
  t,
}: ApplicationCVEditorProps) {
  const [cv, setCv] = useState<CV>(() => ({
    personalInfo: {
      name: initialData.personalInfo?.name ?? '',
      email: initialData.personalInfo?.email ?? '',
      phone: initialData.personalInfo?.phone ?? '',
      location: initialData.personalInfo?.location ?? '',
      linkedin: initialData.personalInfo?.linkedin ?? '',
      github: initialData.personalInfo?.github ?? '',
      website: initialData.personalInfo?.website ?? '',
    },
    summary: initialData.summary ?? '',
    experience: initialData.experience?.length
      ? initialData.experience.map((exp) => ({
          ...exp,
          achievements: exp.achievements?.length ? exp.achievements : [''],
        }))
      : [{ ...emptyExperience }],
    education: initialData.education?.length
      ? initialData.education
      : [{ ...emptyEducation }],
    skills: initialData.skills?.length
      ? initialData.skills.map((skill) => ({
          ...skill,
          items: skill.items?.length ? skill.items : [''],
        }))
      : [{ ...emptySkillCategory }],
  }));

  const updatePersonalInfo = (field: keyof CV['personalInfo'], value: string) => {
    setCv((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }));
  };

  const updateExperience = (index: number, field: keyof Experience, value: unknown) => {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) =>
        i === index ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const addExperience = () => {
    setCv((prev) => ({
      ...prev,
      experience: [...prev.experience, { ...emptyExperience }],
    }));
  };

  const removeExperience = (index: number) => {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  const updateAchievement = (
    expIndex: number,
    achievementIndex: number,
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) => {
        if (i !== expIndex) return exp;
        const achievements = [...exp.achievements];
        achievements[achievementIndex] = value;
        return { ...exp, achievements };
      }),
    }));
  };

  const addAchievement = (expIndex: number) => {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) =>
        i === expIndex ? { ...exp, achievements: [...exp.achievements, ''] } : exp
      ),
    }));
  };

  const removeAchievement = (expIndex: number, achievementIndex: number) => {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) => {
        if (i !== expIndex) return exp;
        return {
          ...exp,
          achievements: exp.achievements.filter((_, j) => j !== achievementIndex),
        };
      }),
    }));
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    setCv((prev) => ({
      ...prev,
      education: prev.education.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const addEducation = () => {
    setCv((prev) => ({
      ...prev,
      education: [...prev.education, { ...emptyEducation }],
    }));
  };

  const removeEducation = (index: number) => {
    setCv((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const updateSkillCategoryName = (index: number, category: string) => {
    setCv((prev) => ({
      ...prev,
      skills: prev.skills.map((skill, i) =>
        i === index ? { ...skill, category } : skill
      ),
    }));
  };

  const updateSkillItem = (
    categoryIndex: number,
    itemIndex: number,
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      skills: prev.skills.map((skill, i) => {
        if (i !== categoryIndex) return skill;
        const items = [...skill.items];
        items[itemIndex] = value;
        return { ...skill, items };
      }),
    }));
  };

  const addSkillItem = (categoryIndex: number) => {
    setCv((prev) => ({
      ...prev,
      skills: prev.skills.map((skill, i) =>
        i === categoryIndex ? { ...skill, items: [...skill.items, ''] } : skill
      ),
    }));
  };

  const removeSkillItem = (categoryIndex: number, itemIndex: number) => {
    setCv((prev) => ({
      ...prev,
      skills: prev.skills.map((skill, i) => {
        if (i !== categoryIndex) return skill;
        return { ...skill, items: skill.items.filter((_, j) => j !== itemIndex) };
      }),
    }));
  };

  const addSkillCategory = () => {
    setCv((prev) => ({
      ...prev,
      skills: [...prev.skills, { ...emptySkillCategory }],
    }));
  };

  const removeSkillCategory = (index: number) => {
    setCv((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Clean empty trailing items before saving
    const cleanedCv: CV = {
      ...cv,
      experience: cv.experience
        .map((exp) => ({
          ...exp,
          achievements: exp.achievements.filter((a) => a.trim() !== ''),
        }))
        .filter((exp) => exp.title.trim() || exp.company.trim()),
      education: cv.education.filter(
        (edu) => edu.degree.trim() || edu.institution.trim()
      ),
      skills: cv.skills
        .map((skill) => ({
          ...skill,
          items: skill.items.filter((item) => item.trim() !== ''),
        }))
        .filter((skill) => skill.category.trim() || skill.items.length > 0),
    };
    onSubmit(cleanedCv);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Personal Info */}
      <Card className="p-5">
        <h3 className="mb-4 text-lg font-semibold">{t('detail.personalInfo')}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="cv-name">{t('cvForm.name')}</Label>
            <Input
              id="cv-name"
              value={cv.personalInfo.name}
              onChange={(e) => updatePersonalInfo('name', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="cv-email">{t('cvForm.email')}</Label>
            <Input
              id="cv-email"
              type="email"
              value={cv.personalInfo.email}
              onChange={(e) => updatePersonalInfo('email', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="cv-phone">{t('cvForm.phone')}</Label>
            <Input
              id="cv-phone"
              value={cv.personalInfo.phone}
              onChange={(e) => updatePersonalInfo('phone', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="cv-location">{t('cvForm.location')}</Label>
            <Input
              id="cv-location"
              value={cv.personalInfo.location}
              onChange={(e) => updatePersonalInfo('location', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="cv-linkedin">LinkedIn</Label>
            <Input
              id="cv-linkedin"
              value={cv.personalInfo.linkedin}
              onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="cv-website">{t('cvForm.website')}</Label>
            <Input
              id="cv-website"
              value={cv.personalInfo.website}
              onChange={(e) => updatePersonalInfo('website', e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Summary */}
      <Card className="p-5">
        <h3 className="mb-4 text-lg font-semibold">{t('detail.summary')}</h3>
        <textarea
          value={cv.summary}
          onChange={(e) => setCv((prev) => ({ ...prev, summary: e.target.value }))}
          rows={4}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </Card>

      {/* Skills */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{t('detail.keySkills')}</h3>
          <Button type="button" variant="outline" size="sm" onClick={addSkillCategory}>
            <Plus className="mr-1 h-4 w-4" />
            {t('cvForm.addCategory')}
          </Button>
        </div>
        <div className="space-y-5">
          {cv.skills.map((skill, categoryIndex) => (
            <div key={categoryIndex} className="rounded-lg border p-4">
              <div className="mb-3 flex items-center gap-2">
                <Input
                  value={skill.category}
                  onChange={(e) =>
                    updateSkillCategoryName(categoryIndex, e.target.value)
                  }
                  placeholder={t('cvForm.categoryPlaceholder')}
                  className="font-medium"
                />
                <button
                  type="button"
                  onClick={() => removeSkillCategory(categoryIndex)}
                  className="rounded-md p-2 text-red-600 hover:bg-red-50"
                  aria-label={t('cvForm.removeCategory')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                {skill.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex items-center gap-2">
                    <Input
                      value={item}
                      onChange={(e) =>
                        updateSkillItem(categoryIndex, itemIndex, e.target.value)
                      }
                      placeholder={t('cvForm.skillPlaceholder')}
                    />
                    <button
                      type="button"
                      onClick={() => removeSkillItem(categoryIndex, itemIndex)}
                      className="rounded-md p-2 text-red-600 hover:bg-red-50"
                      aria-label={t('cvForm.removeSkill')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => addSkillItem(categoryIndex)}
                className="mt-2"
              >
                <Plus className="mr-1 h-4 w-4" />
                {t('cvForm.addSkill')}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Experience */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{t('detail.experience')}</h3>
          <Button type="button" variant="outline" size="sm" onClick={addExperience}>
            <Plus className="mr-1 h-4 w-4" />
            {t('cvForm.addExperience')}
          </Button>
        </div>
        <div className="space-y-5">
          {cv.experience.map((exp, expIndex) => (
            <div key={expIndex} className="rounded-lg border p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-medium">
                  {t('cvForm.experience')} #{expIndex + 1}
                </h4>
                <button
                  type="button"
                  onClick={() => removeExperience(expIndex)}
                  className="rounded-md p-2 text-red-600 hover:bg-red-50"
                  aria-label={t('cvForm.removeExperience')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mb-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>{t('cvForm.position')}</Label>
                  <Input
                    value={exp.title}
                    onChange={(e) =>
                      updateExperience(expIndex, 'title', e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label>{t('cvForm.company')}</Label>
                  <Input
                    value={exp.company}
                    onChange={(e) =>
                      updateExperience(expIndex, 'company', e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label>{t('cvForm.location')}</Label>
                  <Input
                    value={exp.location}
                    onChange={(e) =>
                      updateExperience(expIndex, 'location', e.target.value)
                    }
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    id={`current-${expIndex}`}
                    type="checkbox"
                    checked={exp.current}
                    onChange={(e) =>
                      updateExperience(expIndex, 'current', e.target.checked)
                    }
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor={`current-${expIndex}`} className="mb-0">
                    {t('cvForm.currentPosition')}
                  </Label>
                </div>
                <div>
                  <Label>{t('cvForm.startDate')}</Label>
                  <Input
                    value={exp.startDate}
                    onChange={(e) =>
                      updateExperience(expIndex, 'startDate', e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label>{t('cvForm.endDate')}</Label>
                  <Input
                    value={exp.endDate}
                    onChange={(e) =>
                      updateExperience(expIndex, 'endDate', e.target.value)
                    }
                    disabled={exp.current}
                  />
                </div>
              </div>
              <div className="mb-3">
                <Label>{t('cvForm.description')}</Label>
                <textarea
                  value={exp.description}
                  onChange={(e) =>
                    updateExperience(expIndex, 'description', e.target.value)
                  }
                  rows={3}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>{t('cvForm.achievements')}</Label>
                <div className="space-y-2">
                  {exp.achievements.map((achievement, achievementIndex) => (
                    <div key={achievementIndex} className="flex items-center gap-2">
                      <Input
                        value={achievement}
                        onChange={(e) =>
                          updateAchievement(
                            expIndex,
                            achievementIndex,
                            e.target.value
                          )
                        }
                        placeholder={t('cvForm.achievementPlaceholder')}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          removeAchievement(expIndex, achievementIndex)
                        }
                        className="rounded-md p-2 text-red-600 hover:bg-red-50"
                        aria-label={t('cvForm.removeAchievement')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => addAchievement(expIndex)}
                  className="mt-2"
                >
                  <Plus className="mr-1 h-4 w-4" />
                  {t('cvForm.addAchievement')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Education */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{t('detail.education')}</h3>
          <Button type="button" variant="outline" size="sm" onClick={addEducation}>
            <Plus className="mr-1 h-4 w-4" />
            {t('cvForm.addEducation')}
          </Button>
        </div>
        <div className="space-y-5">
          {cv.education.map((edu, eduIndex) => (
            <div key={eduIndex} className="rounded-lg border p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-medium">
                  {t('cvForm.education')} #{eduIndex + 1}
                </h4>
                <button
                  type="button"
                  onClick={() => removeEducation(eduIndex)}
                  className="rounded-md p-2 text-red-600 hover:bg-red-50"
                  aria-label={t('cvForm.removeEducation')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>{t('cvForm.degree')}</Label>
                  <Input
                    value={edu.degree}
                    onChange={(e) =>
                      updateEducation(eduIndex, 'degree', e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label>{t('cvForm.institution')}</Label>
                  <Input
                    value={edu.institution}
                    onChange={(e) =>
                      updateEducation(eduIndex, 'institution', e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label>{t('cvForm.location')}</Label>
                  <Input
                    value={edu.location}
                    onChange={(e) =>
                      updateEducation(eduIndex, 'location', e.target.value)
                    }
                  />
                </div>
                <div>
                  <Label>{t('cvForm.graduationDate')}</Label>
                  <Input
                    value={edu.graduationDate}
                    onChange={(e) =>
                      updateEducation(eduIndex, 'graduationDate', e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label>{t('cvForm.gpa')}</Label>
                  <Input
                    value={edu.gpa}
                    onChange={(e) =>
                      updateEducation(eduIndex, 'gpa', e.target.value)
                    }
                  />
                </div>
                <div>
                  <Label>{t('cvForm.description')}</Label>
                  <Input
                    value={edu.description}
                    onChange={(e) =>
                      updateEducation(eduIndex, 'description', e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t('actions.cancel')}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('actions.saving')}
            </>
          ) : (
            t('actions.save')
          )}
        </Button>
      </div>
    </form>
  );
}
