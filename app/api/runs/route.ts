import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/runs — list last 5 runs
export async function GET() {
  try {
    const runs = await prisma.runRecord.findMany({
      include: { steps: { orderBy: { order: 'asc' } } },
      orderBy: { startTime: 'desc' },
      take: 5,
    });
    return NextResponse.json(runs);
  } catch (error) {
    console.error('Failed to fetch runs:', error);
    return NextResponse.json({ error: 'Failed to fetch runs' }, { status: 500 });
  }
}
