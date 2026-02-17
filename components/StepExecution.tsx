'use client';

import { StepExecution as StepExecutionType } from '@/types/workflow';
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useState } from 'react';

interface StepExecutionProps {
  step: StepExecutionType;
}

export function StepExecution({ step }: StepExecutionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusIcon = () => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'running':
        return <Clock className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = () => {
    switch (step.status) {
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/30';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/30';
      case 'running':
        return 'bg-blue-100 dark:bg-blue-900/30';
      default:
        return 'bg-gray-100 dark:bg-gray-900/30';
    }
  };

  return (
    <div className={`border border-border rounded-lg overflow-hidden ${getStatusColor()}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      >
        {getStatusIcon()}

        <div className="flex-1 text-left">
          <h3 className="font-semibold text-foreground">{step.stepName}</h3>
          <p className="text-sm text-muted-foreground">
            {step.duration ? `${step.duration}ms` : 'Processing...'}
          </p>
        </div>

        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <div className="border-t border-border px-4 py-4 space-y-3">
          {step.input && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                Input
              </p>
              <div className="bg-background rounded p-3 text-sm text-foreground break-words max-h-32 overflow-y-auto font-mono text-xs">
                {step.input}
              </div>
            </div>
          )}

          {step.output && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                Output
              </p>
              <div className="bg-background rounded p-3 text-sm text-foreground break-words max-h-32 overflow-y-auto font-mono text-xs">
                {step.output}
              </div>
            </div>
          )}

          {step.error && (
            <div>
              <p className="text-xs font-semibold text-red-600 uppercase mb-2">
                Error
              </p>
              <div className="bg-red-100 dark:bg-red-900/30 rounded p-3 text-sm text-red-800 dark:text-red-200 break-words font-mono text-xs">
                {step.error}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
