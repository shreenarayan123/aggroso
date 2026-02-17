'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Workflow, RunRecord } from '@/types/workflow';

interface WorkflowContextType {
  workflows: Workflow[];
  runHistory: RunRecord[];
  isLoading: boolean;
  createWorkflow: (workflow: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Workflow>;
  updateWorkflow: (id: string, workflow: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Workflow>;
  deleteWorkflow: (id: string) => Promise<void>;
  addRun: (run: RunRecord) => void;
  refreshWorkflows: () => Promise<void>;
  refreshRuns: () => Promise<void>;
}

const WorkflowContext = createContext<WorkflowContextType | undefined>(undefined);

export function WorkflowProvider({ children }: { children: React.ReactNode }) {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [runHistory, setRunHistory] = useState<RunRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshWorkflows = useCallback(async () => {
    try {
      const res = await fetch('/api/workflows');
      if (res.ok) {
        const data = await res.json();
        setWorkflows(data);
      }
    } catch (error) {
      console.error('Failed to fetch workflows:', error);
    }
  }, []);

  const refreshRuns = useCallback(async () => {
    try {
      const res = await fetch('/api/runs');
      if (res.ok) {
        const data = await res.json();
        setRunHistory(data);
      }
    } catch (error) {
      console.error('Failed to fetch runs:', error);
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      await Promise.all([refreshWorkflows(), refreshRuns()]);
      setIsLoading(false);
    }
    loadData();
  }, [refreshWorkflows, refreshRuns]);

  const createWorkflow = async (workflowData: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workflow> => {
    const res = await fetch('/api/workflows', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workflowData),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Failed to create workflow');
    }

    const workflow = await res.json();
    setWorkflows((prev) => [workflow, ...prev]);
    return workflow;
  };

  const updateWorkflow = async (id: string, workflowData: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workflow> => {
    const res = await fetch(`/api/workflows/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workflowData),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Failed to update workflow');
    }

    const workflow = await res.json();
    setWorkflows((prev) => prev.map((w) => (w.id === id ? workflow : w)));
    return workflow;
  };

  const deleteWorkflow = async (id: string) => {
    const res = await fetch(`/api/workflows/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      throw new Error('Failed to delete workflow');
    }
    setWorkflows((prev) => prev.filter((w) => w.id !== id));
  };

  const addRun = (run: RunRecord) => {
    setRunHistory((prev) => [run, ...prev].slice(0, 5));
  };

  return (
    <WorkflowContext.Provider
      value={{
        workflows,
        runHistory,
        isLoading,
        createWorkflow,
        updateWorkflow,
        deleteWorkflow,
        addRun,
        refreshWorkflows,
        refreshRuns,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}

export function useWorkflow() {
  const context = useContext(WorkflowContext);
  if (context === undefined) {
    throw new Error('useWorkflow must be used within a WorkflowProvider');
  }
  return context;
}
