export type StepType = 'clean-text' | 'summarize' | 'extract-key-points' | 'tag-category';

export interface WorkflowStep {
  id: string;
  type: StepType;
  name: string;
  description: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  createdAt: Date;
  updatedAt: Date;
}

export interface RunRecord {
  id: string;
  workflowId: string;
  workflowName: string;
  input: string;
  output: string;
  status: 'running' | 'completed' | 'failed';
  startTime: Date;
  endTime?: Date;
  duration?: number; // in milliseconds
  steps: StepExecution[];
}

export interface StepExecution {
  id: string;
  stepId: string;
  stepName: string;
  stepType: StepType;
  status: 'pending' | 'running' | 'completed' | 'failed';
  input: string;
  output?: string;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  error?: string;
}

export const STEP_TYPES: Record<StepType, { label: string; description: string }> = {
  'clean-text': {
    label: 'Clean Text',
    description: 'Remove extra whitespace, special characters, and normalize text',
  },
  'summarize': {
    label: 'Summarize',
    description: 'Generate a concise summary of the text',
  },
  'extract-key-points': {
    label: 'Extract Key Points',
    description: 'Identify and extract main points from the text',
  },
  'tag-category': {
    label: 'Tag Category',
    description: 'Automatically categorize the text content',
  },
};
