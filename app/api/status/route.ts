import { prisma } from '@/lib/prisma';
import { openai } from '@/lib/openai';
import { NextResponse } from 'next/server';

// GET /api/status — health check for backend, database, and LLM
export async function GET() {
  const services = [];

  // 1. Backend API check (always healthy if this runs)
  services.push({
    name: 'Backend API',
    status: 'healthy',
    latency: 0,
    message: 'Next.js API routes are operational',
  });

  // 2. Database check
  const dbStart = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const dbLatency = Date.now() - dbStart;
    services.push({
      name: 'Database',
      status: dbLatency < 2000 ? 'healthy' : 'degraded',
      latency: dbLatency,
      message: `Neon PostgreSQL connected (${dbLatency}ms)`,
    });
  } catch (error) {
    services.push({
      name: 'Database',
      status: 'offline',
      latency: Date.now() - dbStart,
      message: error instanceof Error ? error.message : 'Database connection failed',
    });
  }

  // 3. LLM check
  const llmStart = Date.now();
  try {
    await openai.models.list();
    const llmLatency = Date.now() - llmStart;
    services.push({
      name: 'LLM Connection',
      status: llmLatency < 5000 ? 'healthy' : 'degraded',
      latency: llmLatency,
      message: `OpenAI GPT-4o-mini connected (${llmLatency}ms)`,
    });
  } catch (error) {
    services.push({
      name: 'LLM Connection',
      status: 'offline',
      latency: Date.now() - llmStart,
      message: error instanceof Error ? error.message : 'LLM connection failed',
    });
  }

  // Calculate overall status
  const allHealthy = services.every((s) => s.status === 'healthy');
  const anyOffline = services.some((s) => s.status === 'offline');
  const overallStatus = anyOffline ? 'offline' : allHealthy ? 'healthy' : 'degraded';

  return NextResponse.json({
    overall: overallStatus,
    services,
    timestamp: new Date().toISOString(),
  });
}
