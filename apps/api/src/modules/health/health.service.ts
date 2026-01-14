import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { RedisService } from '@/core/redis/redis.service';

export interface HealthStatus {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  version: string;
}

export interface ComponentHealth {
  name: string;
  status: 'healthy' | 'unhealthy';
  responseTime?: number;
  error?: string;
}

export interface DetailedHealthStatus extends HealthStatus {
  components: ComponentHealth[];
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);
  private readonly startTime: number;

  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {
    this.startTime = Date.now();
  }

  /**
   * Basic health check - just returns OK if the service is running
   */
  async getHealth(): Promise<HealthStatus> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      version: process.env.npm_package_version || '1.0.0',
    };
  }

  /**
   * Liveness probe - checks if the application is running
   * Used by Kubernetes to determine if the container should be restarted
   */
  async getLiveness(): Promise<{ status: 'ok' }> {
    return { status: 'ok' };
  }

  /**
   * Readiness probe - checks if the application is ready to accept traffic
   * Checks database and Redis connectivity
   */
  async getReadiness(): Promise<DetailedHealthStatus> {
    const components: ComponentHealth[] = [];
    let overallStatus: 'ok' | 'error' = 'ok';

    // Check database connectivity
    const dbHealth = await this.checkDatabase();
    components.push(dbHealth);
    if (dbHealth.status === 'unhealthy') {
      overallStatus = 'error';
    }

    // Check Redis connectivity
    const redisHealth = await this.checkRedis();
    components.push(redisHealth);
    if (redisHealth.status === 'unhealthy') {
      overallStatus = 'error';
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      version: process.env.npm_package_version || '1.0.0',
      components,
    };
  }

  /**
   * Check database connectivity
   */
  private async checkDatabase(): Promise<ComponentHealth> {
    const startTime = Date.now();

    try {
      // Execute a simple query to check database connectivity
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        name: 'database',
        status: 'healthy',
        responseTime: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error('Database health check failed', error);

      return {
        name: 'database',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Check Redis connectivity
   */
  private async checkRedis(): Promise<ComponentHealth> {
    const startTime = Date.now();

    try {
      const client = this.redisService.getClient();

      if (!client) {
        throw new Error('Redis client not initialized');
      }

      // Execute a PING command to check Redis connectivity
      const result = await client.ping();

      if (result !== 'PONG') {
        throw new Error(`Unexpected Redis response: ${result}`);
      }

      return {
        name: 'redis',
        status: 'healthy',
        responseTime: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error('Redis health check failed', error);

      return {
        name: 'redis',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get detailed system information
   */
  async getSystemInfo() {
    return {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      memory: {
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024),
      },
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      pid: process.pid,
      env: process.env.NODE_ENV || 'development',
    };
  }
}
