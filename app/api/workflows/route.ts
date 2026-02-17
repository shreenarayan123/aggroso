import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/workflows — list all workflows with steps
export async function GET() {
  try {
    const workflows = await prisma.workflow.findMany({
      include: { steps: { orderBy: { order: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(workflows);
  } catch (error) {
    console.error('Failed to fetch workflows:', error);
    return NextResponse.json({ error: 'Failed to fetch workflows' }, { status: 500 });
  }
}

// POST /api/workflows — create a new workflow
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, steps } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Workflow name is required' }, { status: 400 });
    }

    if (!steps || !Array.isArray(steps) || steps.length === 0) {
      return NextResponse.json({ error: 'At least one step is required' }, { status: 400 });
    }

    if (steps.length > 4) {
      return NextResponse.json({ error: 'Maximum 4 steps allowed' }, { status: 400 });
    }

    const workflow = await prisma.workflow.create({
      data: {
        name: name.trim(),
        description: description?.trim() || '',
        steps: {
          create: steps.map((step: { type: string; name: string; description: string }, index: number) => ({
            type: step.type,
            name: step.name,
            description: step.description || '',
            order: index,
          })),
        },
      },
      include: { steps: { orderBy: { order: 'asc' } } },
    });

    return NextResponse.json(workflow, { status: 201 });
  } catch (error) {
    console.error('Failed to create workflow:', error);
    return NextResponse.json({ error: 'Failed to create workflow' }, { status: 500 });
  }
}
