import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { HealthService } from './health.service';
import { Public } from '@/common/decorators';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '健康检查' })
  @ApiResponse({ status: 200, description: '服务运行正常' })
  async getHealth() {
    return this.healthService.getHealth();
  }

  @Get('live')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '存活探针 - Kubernetes liveness probe' })
  @ApiResponse({ status: 200, description: '服务存活' })
  async getLiveness() {
    return this.healthService.getLiveness();
  }

  @Get('ready')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '就绪探针 - Kubernetes readiness probe' })
  @ApiResponse({ status: 200, description: '服务就绪' })
  @ApiResponse({ status: 503, description: '服务未就绪' })
  async getReadiness() {
    const result = await this.healthService.getReadiness();

    if (result.status === 'error') {
      throw new HttpException(result, HttpStatus.SERVICE_UNAVAILABLE);
    }

    return result;
  }

  @Get('info')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '获取系统信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getSystemInfo() {
    return this.healthService.getSystemInfo();
  }
}
