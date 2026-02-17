import { prisma } from '@/lib/prisma';
import { processStepWithLLM } from '@/lib/openai';
import { NextResponse } from 'next/server';

// POST /api/workflows/[id]/run — execute a workflow
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { input } = body;

    if (!input || typeof input !== 'string' || !input.trim()) {
      return NextResponse.json({ error: 'Input text is required' }, { status: 400 });
    }

    if (input.length > 5000) {
      return NextResponse.json({ error: 'Input must be less than 5000 characters' }, { status: 400 });
    }

    // Fetch the workflow with steps
    const workflow = await prisma.workflow.findUnique({
      where: { id },
      include: { steps: { orderBy: { order: 'asc' } } },
    });

    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    if (workflow.steps.length === 0) {
      return NextResponse.json({ error: 'Workflow has no steps' }, { status: 400 });
    }

    // Create run record
    const runRecord = await prisma.runRecord.create({
      data: {
        workflowId: workflow.id,
        workflowName: workflow.name,
        input: input.trim(),
        status: 'running',
      },
    });

    const startTime = Date.now();
    let currentInput = input.trim();
    const stepExecutions = [];

    try {
      for (let i = 0; i < workflow.steps.length; i++) {
        const step = workflow.steps[i];
        const stepStartTime = Date.now();

        // Create step execution record
        const stepExec = await prisma.stepExecution.create({
          data: {
            runId: runRecord.id,
            stepId: step.id,
            stepName: step.name,
            stepType: step.type,
            status: 'running',
            input: currentInput,
            startTime: new Date(),
            order: i,
          },
        });

        try {
          // Process with LLM
          const output = await processStepWithLLM(step.type, currentInput);
          const stepEndTime = Date.now();

          // Update step execution
          await prisma.stepExecution.update({
            where: { id: stepExec.id },
            data: {
              status: 'completed',
              output,
              endTime: new Date(),
              duration: stepEndTime - stepStartTime,
            },
          });

          stepExecutions.push({
            ...stepExec,
            status: 'completed',
            output,
            endTime: new Date(),
            duration: stepEndTime - stepStartTime,
          });

          currentInput = output;
        } catch (stepError) {
          const stepEndTime = Date.now();
          const errorMessage = stepError instanceof Error ? stepError.message : 'Unknown error';

          await prisma.stepExecution.update({
            where: { id: stepExec.id },
            data: {
              status: 'failed',
              error: errorMessage,
              endTime: new Date(),
              duration: stepEndTime - stepStartTime,
            },
          });

          stepExecutions.push({
            ...stepExec,
            status: 'failed',
            error: errorMessage,
            endTime: new Date(),
            duration: stepEndTime - stepStartTime,
          });

          throw stepError;
        }
      }

      // Update run as completed
      const endTime = Date.now();
      const updatedRun = await prisma.runRecord.update({
        where: { id: runRecord.id },
        data: {
          status: 'completed',
          output: currentInput,
          endTime: new Date(),
          duration: endTime - startTime,
        },
        include: { steps: { orderBy: { order: 'asc' } } },
      });

      return NextResponse.json(updatedRun);
    } catch (error) {
      // Update run as failed
      const endTime = Date.now();
      const updatedRun = await prisma.runRecord.update({
        where: { id: runRecord.id },
        data: {
          status: 'failed',
          output: '',
          endTime: new Date(),
          duration: endTime - startTime,
        },
        include: { steps: { orderBy: { order: 'asc' } } },
      });

      return NextResponse.json(updatedRun);
    }
  } catch (error) {
    console.error('Failed to execute workflow:', error);
    return NextResponse.json({ error: 'Failed to execute workflow' }, { status: 500 });
  }
}
