'use client';

import { Suspense } from 'react';
import { StepCard } from '@/components/StepCard';
import { useWorkflow } from '@/context/WorkflowContext';
import { WorkflowStep, STEP_TYPES, StepType } from '@/types/workflow';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Plus, Save, ArrowRight } from 'lucide-react';

function BuilderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { workflows, createWorkflow, updateWorkflow } = useWorkflow();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const workflowId = searchParams.get('id');
  const isEditing = !!workflowId;

  // Load existing workflow if editing
  useEffect(() => {
    if (isEditing) {
      const workflow = workflows.find((w) => w.id === workflowId);
      if (workflow) {
        setName(workflow.name);
        setDescription(workflow.description);
        setSteps(workflow.steps);
      }
    }
  }, [isEditing, workflowId, workflows]);

  const handleAddStep = (stepType: StepType) => {
    if (steps.length >= 4) {
      alert('Maximum 4 steps allowed per workflow');
      return;
    }

    const stepInfo = STEP_TYPES[stepType];
    const newStep: WorkflowStep = {
      id: `step-${Date.now()}`,
      type: stepType,
      name: stepInfo.label,
      description: stepInfo.description,
    };

    setSteps([...steps, newStep]);
  };

  const handleRemoveStep = (stepId: string) => {
    setSteps(steps.filter((s) => s.id !== stepId));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Please enter a workflow name');
      return;
    }

    if (steps.length === 0) {
      alert('Please add at least one step');
      return;
    }

    setIsLoading(true);

    try {
      const workflowData = {
        name,
        description,
        steps,
      };

      let savedWorkflow;
      if (isEditing) {
        savedWorkflow = await updateWorkflow(workflowId, workflowData);
      } else {
        savedWorkflow = await createWorkflow(workflowData);
      }

      router.push(`/runner?workflowId=${savedWorkflow.id}`);
    } catch (error) {
      console.error('Failed to save workflow:', error);
      alert('Failed to save workflow');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {isEditing ? 'Edit Workflow' : 'Create Workflow'}
          </h1>
          <p className="text-muted-foreground">
            Design your text processing pipeline by adding up to 4 steps
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-8 space-y-8">
          {/* Workflow Details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Workflow Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Text Cleanup Pipeline"
                className="w-full px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this workflow does..."
                rows={3}
                className="w-full px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
              />
            </div>
          </div>

          {/* Steps Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">
                Steps ({steps.length}/4)
              </h2>
            </div>

            {steps.length > 0 && (
              <div className="space-y-3">
                {steps.map((step) => (
                  <StepCard
                    key={step.id}
                    step={step}
                    onRemove={handleRemoveStep}
                  />
                ))}
              </div>
            )}

            {steps.length === 0 && (
              <div className="text-center py-8 border border-dashed border-border rounded-lg">
                <p className="text-muted-foreground mb-4">No steps added yet</p>
                <p className="text-sm text-muted-foreground">Add steps below to build your workflow</p>
              </div>
            )}

            {/* Add Step Buttons */}
            {steps.length < 4 && (
              <div className="space-y-2 pt-4">
                <p className="text-sm font-medium text-foreground">Add Step:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(STEP_TYPES) as StepType[]).map((stepType) => (
                    <button
                      key={stepType}
                      onClick={() => handleAddStep(stepType)}
                      className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary transition-colors text-sm font-medium"
                    >
                      <Plus className="w-4 h-4" />
                      {STEP_TYPES[stepType].label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-8 border-t border-border">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              <Save className="w-4 h-4" />
              {isLoading ? 'Saving...' : isEditing ? 'Update Workflow' : 'Save Workflow'}
            </button>

            {steps.length > 0 && (
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                Save & Run
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Builder() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div>}>
      <BuilderContent />
    </Suspense>
  );
}
