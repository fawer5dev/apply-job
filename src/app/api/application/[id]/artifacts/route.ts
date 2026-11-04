import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { requireAuthApi } from '@/lib/auth/server-session';
import {
  applicationArtifactsSchema,
  applicationCVSchema,
} from '@/lib/utils/validation';

// PATCH - Update application artifacts (custom CV and/or cover letter content)
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireAuthApi();
    const { id } = await context.params;
    const body = await request.json();

    const parseResult = applicationArtifactsSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid artifacts payload', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { customCV, coverLetterContent } = parseResult.data;

    if (customCV === undefined && coverLetterContent === undefined) {
      return NextResponse.json(
        { error: 'No artifacts provided to update' },
        { status: 400 }
      );
    }

    // Load the application with its cover letter relation to verify ownership
    const application = await prisma.applications.findUnique({
      where: { id, userId },
      include: { cover_letters: { select: { id: true, userId: true } } },
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // Run updates in a transaction so both artifacts stay in sync
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await prisma.$transaction(async (tx: any) => {
      const updatePromises: Promise<unknown>[] = [];

      if (customCV !== undefined) {
        // Extra safety: re-validate parsed result to ensure clean data
        const validatedCV = applicationCVSchema.parse(customCV);
        updatePromises.push(
          tx.applications.update({
            where: { id, userId },
            data: { customCV: validatedCV as never },
          })
        );
      }

      if (coverLetterContent !== undefined) {
        if (!application.coverLetterId || !application.cover_letters) {
          throw new Error('No cover letter found for this application');
        }

        // Verify ownership of the cover letter record as well
        if (application.cover_letters.userId !== userId) {
          throw new Error('Unauthorized');
        }

        updatePromises.push(
          tx.cover_letters.update({
            where: { id: application.coverLetterId, userId },
            data: { content: coverLetterContent },
          })
        );
      }

      return Promise.all(updatePromises);
    });

    // Return the updated application with all relations for the UI
    const fullApplication = await prisma.applications.findUnique({
      where: { id, userId },
      include: {
        job_listings: {
          select: {
            title: true,
            company: true,
            location: true,
            workMode: true,
            salary: true,
            description: true,
          },
        },
        base_cvs: {
          select: {
            title: true,
          },
        },
        cover_letters: {
          select: {
            content: true,
            htmlContent: true,
          },
        },
      },
    });

    return NextResponse.json({ application: fullApplication });
  } catch (error) {
    console.error('Error updating application artifacts:', error);
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (
      error instanceof Error &&
      error.message === 'No cover letter found for this application'
    ) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Error updating application artifacts' },
      { status: 500 }
    );
  }
}
