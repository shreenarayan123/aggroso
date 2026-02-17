import { RunRecord, StepExecution } from '@/types/workflow';

export async function executeWorkflow(
  workflowId: string,
  input: string,
  onStepProgress?: (stepExecution: StepExecution) => void
): Promise<RunRecord> {
  // Call the backend API to execute the workflow
  const res = await fetch(`/api/workflows/${workflowId}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to execute workflow');
  }

  const result: RunRecord = await res.json();

  // Notify about completed steps (simulate progress for UI)
  if (onStepProgress && result.steps) {
    for (const step of result.steps) {
      onStepProgress(step);
    }
  }

  return result;
}
