import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/runs/[id] — get a single run with details
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const run = await prisma.runRecord.findUnique({
      where: { id },
      include: { steps: { orderBy: { order: 'asc' } } },
    });

    if (!run) {
      return NextResponse.json({ error: 'Run not found' }, { status: 404 });
    }

    return NextResponse.json(run);
  } catch (error) {
    console.error('Failed to fetch run:', error);
    return NextResponse.json({ error: 'Failed to fetch run' }, { status: 500 });
  }
}
