import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api/health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Liveness probe - checks if the service is running
   * Used by Kubernetes to determine if the pod should be restarted
   */
  @Get('liveness')
  liveness() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  /**
   * Readiness probe - checks if the service is ready to accept traffic
   * Used by Kubernetes to determine if the pod should receive traffic
   * Returns 503 if unhealthy to prevent Kubernetes from routing traffic
   */
  @Get('readiness')
  async readiness(@Res() res: Response) {
    const checks: Record<string, boolean> = {
      database: await this.prisma.isHealthy(),
    };

    const allHealthy = Object.values(checks).every(Boolean);

    const responseBody = {
      status: allHealthy ? 'ok' : 'degraded',
      checks,
      timestamp: new Date().toISOString(),
    };

    // Return 503 if any check fails so Kubernetes won't route traffic
    const statusCode = allHealthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
    
    return res.status(statusCode).json(responseBody);
  }
}
