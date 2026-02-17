'use client';

import { WorkflowStep, STEP_TYPES } from '@/types/workflow';
import { Trash2, GripVertical } from 'lucide-react';

interface StepCardProps {
  step: WorkflowStep;
  onRemove: (stepId: string) => void;
  isDragging?: boolean;
}

export function StepCard({ step, onRemove, isDragging }: StepCardProps) {
  const stepInfo = STEP_TYPES[step.type];

  return (
    <div
      className={`bg-card border-2 border-border rounded-lg p-4 flex items-start gap-4 transition-all ${
        isDragging ? 'opacity-50 border-primary' : 'hover:border-primary'
      }`}
      draggable
    >
      <GripVertical className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1" />
      
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-foreground">{step.name}</h3>
        <p className="text-sm text-muted-foreground mt-1">{stepInfo.description}</p>
      </div>

      <button
        onClick={() => onRemove(step.id)}
        className="flex-shrink-0 p-2 text-muted-foreground hover:text-destructive transition-colors rounded-lg hover:bg-destructive/10"
        aria-label="Remove step"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
