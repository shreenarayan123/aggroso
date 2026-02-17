'use client';

import { Suspense } from 'react';
import { StepExecution } from '@/components/StepExecution';
import { useWorkflow } from '@/context/WorkflowContext';
import { executeWorkflow } from '@/lib/workflowEngine';
import { RunRecord, StepExecution as StepExecutionType, Workflow } from '@/types/workflow';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Play, RotateCcw, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';

function RunnerContent() {
  const searchParams = useSearchParams();
  const { workflows, addRun, refreshRuns } = useWorkflow();

  const workflowId = searchParams.get('workflowId');
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [run, setRun] = useState<RunRecord | null>(null);
  const [steps, setSteps] = useState<StepExecutionType[]>([]);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [expandedResults, setExpandedResults] = useState(false);

  // Load workflow
  useEffect(() => {
    if (workflowId) {
      const found = workflows.find((w) => w.id === workflowId);
      setWorkflow(found || null);
    }
  }, [workflowId, workflows]);

  const handleRun = async () => {
    if (!workflow) {
      alert('No workflow selected');
      return;
    }

    if (!input.trim()) {
      alert('Please enter some text to process');
      return;
    }

    if (input.length > 5000) {
      alert('Input text must be less than 5000 characters');
      return;
    }

    setIsRunning(true);
    setSteps([]);
    setRun(null);

    try {
      const result = await executeWorkflow(
        workflow.id,
        input,
        (stepExecution) => {
          setSteps((prev) => {
            const existing = prev.findIndex(
              (s) => s.id === stepExecution.id
            );
            if (existing >= 0) {
              const updated = [...prev];
              updated[existing] = stepExecution;
              return updated;
            }
            return [...prev, stepExecution];
          });
        }
      );

      setRun(result);
      addRun(result);
      setExpandedResults(true);
      await refreshRuns();
    } catch (error) {
      console.error('Workflow execution failed:', error);
      alert('Workflow execution failed. Check the status page for LLM connectivity.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setInput('');
    setRun(null);
    setSteps([]);
  };

  const handleCopyOutput = () => {
    if (run?.output) {
      navigator.clipboard.writeText(run.output);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Run Workflow</h1>
          <p className="text-muted-foreground">
            {workflow
              ? `Execute "${workflow.name}" with your input text`
              : 'Select a workflow to run'}
          </p>
        </div>

        {!workflow ? (
          <div className="bg-card border border-border rounded-lg p-8 text-center">
            <p className="text-muted-foreground mb-4">No workflow selected</p>
            <p className="text-sm text-muted-foreground">
              Please select a workflow from the builder page or pass a workflowId in the URL
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Input Section */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Input Text *
                </label>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter text to process (max 5000 characters)..."
                  rows={6}
                  disabled={isRunning}
                  className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground disabled:opacity-50"
                />
                <div className="flex justify-between items-center mt-2">
                  <p className="text-xs text-muted-foreground">
                    {input.length} / 5000 characters
                  </p>
                  {input.length > 5000 && (
                    <p className="text-xs text-red-600">Text is too long</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleRun}
                  disabled={isRunning || !input.trim() || input.length > 5000}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  <Play className="w-4 h-4" />
                  {isRunning ? 'Running (processing with AI)...' : 'Run Workflow'}
                </button>

                <button
                  onClick={handleReset}
                  disabled={isRunning}
                  className="flex items-center gap-2 px-6 py-3 border border-border rounded-lg font-medium text-foreground hover:bg-secondary disabled:opacity-50 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>

              {/* Workflow Steps Preview */}
              <div className="pt-4 border-t border-border space-y-2">
                <p className="text-sm font-medium text-foreground">Workflow Steps:</p>
                <div className="flex flex-wrap gap-2">
                  {workflow.steps.map((step) => (
                    <span
                      key={step.id}
                      className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full"
                    >
                      {step.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Execution Progress */}
            {steps.length > 0 && (
              <div className="bg-card border border-border rounded-lg p-6 space-y-4">
                <h2 className="text-xl font-bold text-foreground">Execution Progress</h2>
                <div className="space-y-3">
                  {steps.map((step) => (
                    <StepExecution key={step.id} step={step} />
                  ))}
                </div>
              </div>
            )}

            {/* Results Section */}
            {run && (
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedResults(!expandedResults)}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-secondary/50 transition-colors"
                >
                  <h2 className="text-xl font-bold text-foreground">Results</h2>
                  {expandedResults ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>

                {expandedResults && (
                  <div className="border-t border-border px-6 py-4 space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-foreground">Output</p>
                        <button
                          onClick={handleCopyOutput}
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
                      <div className="bg-background rounded-lg p-4 border border-border max-h-64 overflow-y-auto">
                        <p className="text-sm text-foreground whitespace-pre-wrap break-words font-mono text-xs">
                          {run.output}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          Status
                        </p>
                        <p className="text-sm font-medium text-foreground capitalize">
                          {run.status}
                        </p>
                      </div>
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
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function Runner() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div>}>
      <RunnerContent />
    </Suspense>
  );
}
