'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface CoverLetterEditorProps {
  initialContent: string;
  onSubmit: (content: string) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  t: (key: string) => string;
}

export function CoverLetterEditor({
  initialContent,
  onSubmit,
  onCancel,
  isSubmitting,
  t,
}: CoverLetterEditorProps) {
  const [content, setContent] = useState(initialContent);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(content);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="cover-letter-content" className="mb-2 block">
          {t('detail.coverLetter')}
        </Label>
        <textarea
          id="cover-letter-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={24}
          maxLength={10000}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm leading-relaxed placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="mt-1 text-right text-xs text-gray-500">
          {content.length}/10000
        </p>
      </div>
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
