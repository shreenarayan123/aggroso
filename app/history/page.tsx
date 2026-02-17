'use client';

import { Suspense } from 'react';
import { StepExecution } from '@/components/StepExecution';
import { useWorkflow } from '@/context/WorkflowContext';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { RunRecord } from '@/types/workflow';

function HistoryContent() {
  const searchParams = useSearchParams();
  const { runHistory } = useWorkflow();

  const runId = searchParams.get('id');
  const [selectedRun, setSelectedRun] = useState<RunRecord | null>(null);
  const [expandedRun, setExpandedRun] = useState<string | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);

  // Load selected run
  useEffect(() => {
    if (runId) {
      const run = runHistory.find((r) => r.id === runId);
      setSelectedRun(run || null);
      setExpandedRun(runId);
    }
  }, [runId, runHistory]);

  const handleCopyOutput = (output: string) => {
    navigator.clipboard.writeText(output);
    setCopiedOutput(true);
    setTimeout(() => setCopiedOutput(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Run History</h1>
          <p className="text-muted-foreground">
            View the last 5 workflow executions
          </p>
        </div>

        {runHistory.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-8 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">No runs yet</p>
            <p className="text-sm text-muted-foreground">
              Execute a workflow to see the results here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {runHistory.map((run) => (
              <div
                key={run.id}
                className="bg-card border border-border rounded-lg overflow-hidden transition-all"
              >
                <button
                  onClick={() =>
                    setExpandedRun(expandedRun === run.id ? null : run.id)
                  }
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center gap-4 text-left flex-1">
                    {run.status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    )}

                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">
                        {run.workflowName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(run.startTime).toLocaleString()} • {run.duration}ms
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded capitalize ${
                        run.status === 'completed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200'
                      }`}
                    >
                      {run.status}
                    </span>

                    {expandedRun === run.id ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {expandedRun === run.id && (
                  <div className="border-t border-border px-6 py-4 space-y-6">
                    {/* Input Section */}
                    <div>
                      <p className="text-sm font-semibold text-foreground mb-2">
                        Input
                      </p>
                      <div className="bg-background rounded-lg p-4 border border-border max-h-40 overflow-y-auto">
                        <p className="text-sm text-foreground whitespace-pre-wrap break-words font-mono text-xs">
                          {run.input}
                        </p>
                      </div>
                    </div>

                    {/* Output Section */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-semibold text-foreground">Output</p>
                        <button
                          onClick={() => handleCopyOutput(run.output)}
                          className="flex items-center gap-2 px-2 py-1 text-xs bg-secondary rounded hover:bg-secondary/80 transition-colors text-foreground"
                        >
                          {copiedOutput ? (
                            <>
                              <Check className="w-3 h-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <div className="bg-background rounded-lg p-4 border border-border max-h-40 overflow-y-auto">
                        <p className="text-sm text-foreground whitespace-pre-wrap break-words font-mono text-xs">
                          {run.output}
                        </p>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 py-4 border-t border-border">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          Total Time
                        </p>
                        <p className="text-sm font-medium text-foreground">
                          {run.duration}ms
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          Steps
                        </p>
                        <p className="text-sm font-medium text-foreground">
                          {run.steps.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          Status
                        </p>
                        <p className="text-sm font-medium text-foreground capitalize">
                          {run.status}
                        </p>
                      </div>
                    </div>

                    {/* Step Details */}
                    {run.steps.length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-border">
                        <p className="text-sm font-semibold text-foreground">
                          Step Details
                        </p>
                        {run.steps.map((step) => (
                          <StepExecution key={step.id} step={step} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function History() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div>}>
      <HistoryContent />
    </Suspense>
  );
}
