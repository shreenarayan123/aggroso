'use client';

import { useWorkflow } from '@/context/WorkflowContext';
import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Activity,
  Zap,
  Database,
  RefreshCw,
  Wifi,
} from 'lucide-react';

interface ServiceStatus {
  name: string;
  status: 'healthy' | 'degraded' | 'offline';
  latency: number;
  message: string;
}

interface StatusResponse {
  overall: 'healthy' | 'degraded' | 'offline';
  services: ServiceStatus[];
  timestamp: string;
}

export default function Status() {
  const { workflows, runHistory } = useWorkflow();
  const [statusData, setStatusData] = useState<StatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchStatus = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const data = await res.json();
        setStatusData(data);
      }
    } catch (error) {
      console.error('Failed to fetch status:', error);
    } finally {
      setIsLoading(false);
      setLastRefresh(new Date());
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleRefresh = () => {
    fetchStatus();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'degraded':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-red-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200';
      case 'degraded':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200';
      default:
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200';
    }
  };

  const getServiceIcon = (name: string) => {
    switch (name) {
      case 'Backend API':
        return <Activity className="w-6 h-6" />;
      case 'Database':
        return <Database className="w-6 h-6" />;
      case 'LLM Connection':
        return <Wifi className="w-6 h-6" />;
      default:
        return <Zap className="w-6 h-6" />;
    }
  };

  const overallStatus = statusData?.overall || 'offline';
  const overallLabel =
    overallStatus === 'healthy'
      ? 'All Systems Operational'
      : overallStatus === 'degraded'
        ? 'Degraded Performance'
        : 'System Offline';

  const avgLatency = statusData
    ? Math.round(
        statusData.services.reduce((sum, s) => sum + s.latency, 0) /
          statusData.services.length
      )
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <main className="px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              System Status
            </h1>
            <p className="text-muted-foreground">
              Monitor the health of StepWise
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Checking...' : 'Refresh'}
          </button>
        </div>

        {/* Overall Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${
                overallStatus === 'healthy'
                  ? 'bg-green-100 dark:bg-green-900/30'
                  : overallStatus === 'degraded'
                    ? 'bg-yellow-100 dark:bg-yellow-900/30'
                    : 'bg-red-100 dark:bg-red-900/30'
              }`}>
                {getStatusIcon(overallStatus)}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Overall Status</p>
                <p className={`text-xl font-bold ${
                  overallStatus === 'healthy'
                    ? 'text-green-600'
                    : overallStatus === 'degraded'
                      ? 'text-yellow-600'
                      : 'text-red-600'
                }`}>
                  {overallLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Latency</p>
                <p className="text-2xl font-bold text-blue-600">{avgLatency}ms</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Database className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Services</p>
                <p className="text-2xl font-bold text-purple-600">
                  {statusData?.services.filter((s) => s.status === 'healthy').length || 0}/
                  {statusData?.services.length || 0} Healthy
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* System Components */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="text-xl font-bold text-foreground">Services</h2>
          </div>

          <div className="divide-y divide-border">
            {statusData?.services.map((service) => (
              <div
                key={service.name}
                className="px-6 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className={`p-2 rounded-lg ${
                    service.status === 'healthy'
                      ? 'text-green-600 bg-green-100 dark:bg-green-900/30'
                      : service.status === 'degraded'
                        ? 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30'
                        : 'text-red-600 bg-red-100 dark:bg-red-900/30'
                  }`}>
                    {getServiceIcon(service.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {service.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {service.message} • Latency: {service.latency}ms
                    </p>
                  </div>
                </div>

                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${getStatusColor(
                    service.status
                  )}`}
                >
                  {service.status}
                </span>
              </div>
            ))}

            {!statusData && !isLoading && (
              <div className="px-6 py-8 text-center text-muted-foreground">
                Failed to load status. Try refreshing.
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-card border border-border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Workflows</p>
            <p className="text-3xl font-bold text-foreground">{workflows.length}</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Executions</p>
            <p className="text-3xl font-bold text-foreground">{runHistory.length}</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Success Rate</p>
            <p className="text-3xl font-bold text-foreground">
              {runHistory.length > 0
                ? Math.round(
                    (runHistory.filter((r) => r.status === 'completed').length /
                      runHistory.length) *
                      100
                  )
                : 0}
              %
            </p>
          </div>
        </div>

        {/* Last Refresh */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Last refreshed: {lastRefresh.toLocaleTimeString()}
          </p>
        </div>
      </main>
    </div>
  );
}
