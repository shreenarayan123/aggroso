'use client';

import { useWorkflow } from '@/context/WorkflowContext';
import Link from 'next/link';
import { ArrowRight, Zap, Workflow, BarChart3 } from 'lucide-react';

export default function Home() {
  const { workflows, runHistory } = useWorkflow();

  const recentWorkflows = workflows.slice(0, 3);
  const recentRuns = runHistory.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          {/* Stats */}
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Workflow className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Workflows</p>
                <p className="text-2xl font-bold text-foreground">{workflows.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Runs</p>
                <p className="text-2xl font-bold text-foreground">{runHistory.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Execution</p>
                <p className="text-2xl font-bold text-foreground">
                  {runHistory.length > 0
                    ? Math.round(
                        runHistory.reduce((sum, r) => sum + (r.duration || 0), 0) /
                          runHistory.length
                      )
                    : 0}
                  ms
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Workflows */}
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Recent Workflows</h2>
            {recentWorkflows.length > 0 ? (
              <div className="space-y-3">
                {recentWorkflows.map((workflow) => (
                  <Link
                    key={workflow.id}
                    href={`/builder?id=${workflow.id}`}
                    className="block bg-card border border-border rounded-lg p-4 hover:border-primary hover:shadow-md transition-all"
                  >
                    <h3 className="font-semibold text-foreground">{workflow.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {workflow.description}
                    </p>
                    <div className="flex gap-1 mt-2">
                      {workflow.steps.slice(0, 3).map((step) => (
                        <span
                          key={step.id}
                          className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
                        >
                          {step.name}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="bg-card border border-border rounded-lg p-8 text-center">
                <Workflow className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No workflows yet</p>
                <Link
                  href="/builder"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                  Create One
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Recent Runs */}
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Recent Runs</h2>
            {recentRuns.length > 0 ? (
              <div className="space-y-3">
                {recentRuns.map((run) => (
                  <Link
                    key={run.id}
                    href={`/history?id=${run.id}`}
                    className="block bg-card border border-border rounded-lg p-4 hover:border-primary hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-foreground">
                        {run.workflowName}
                      </h3>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded ${
                          run.status === 'completed'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                            : run.status === 'failed'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100'
                        }`}
                      >
                        {run.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {run.duration}ms • {run.steps.length} steps
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="bg-card border border-border rounded-lg p-8 text-center">
                <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No runs yet</p>
                <Link
                  href="/runner"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                  Run Workflow
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-start mt-8">
          <Link
            href="/builder"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Create Workflow
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
