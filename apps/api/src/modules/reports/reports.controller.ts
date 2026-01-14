import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ReportsService, ReportQueryDto } from './reports.service';
import { JwtAuthGuard } from '@/common/guards';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('trial-balance')
  @ApiOperation({ summary: 'Trial Balance' })
  @ApiQuery({ name: 'year', required: true, description: 'Year' })
  @ApiQuery({ name: 'month', required: true, description: 'Month' })
  @ApiQuery({ name: 'level', required: false, description: 'Account Level' })
  @ApiQuery({ name: 'includeSubAccounts', required: false, description: 'Include Sub Accounts' })
  @ApiResponse({ status: 200, description: 'Get Success' })
  @ApiResponse({ status: 400, description: 'Parameter Error' })
  async getTrialBalance(
    @CurrentUser() user: CurrentUserPayload,
    @Query('year') year: string,
    @Query('month') month: string,
    @Query('level') level?: string,
    @Query('includeSubAccounts') includeSubAccounts?: string,
  ) {
    if (!user.companyId) {
      throw new Error('Please Select Company First');
    }

    const query: ReportQueryDto = {
      year: parseInt(year, 10),
      month: parseInt(month, 10),
      level: level ? parseInt(level, 10) : undefined,
      includeSubAccounts: includeSubAccounts === 'true',
    };

    return this.reportsService.generateTrialBalance(user.companyId, query);
  }

  @Get('balance-sheet')
  @ApiOperation({ summary: 'Balance Sheet' })
  @ApiQuery({ name: 'year', required: true, description: 'Year' })
  @ApiQuery({ name: 'month', required: true, description: 'Month' })
  @ApiResponse({ status: 200, description: 'Get Success' })
  @ApiResponse({ status: 400, description: 'Parameter Error' })
  async getBalanceSheet(
    @CurrentUser() user: CurrentUserPayload,
    @Query('year') year: string,
    @Query('month') month: string,
  ) {
    if (!user.companyId) {
      throw new Error('Please Select Company First');
    }

    const query: ReportQueryDto = {
      year: parseInt(year, 10),
      month: parseInt(month, 10),
    };

    return this.reportsService.generateBalanceSheet(user.companyId, query);
  }

  @Get('income-statement')
  @ApiOperation({ summary: 'Income Statement' })
  @ApiQuery({ name: 'year', required: true, description: 'Year' })
  @ApiQuery({ name: 'month', required: true, description: 'Month' })
  @ApiResponse({ status: 200, description: 'Get Success' })
  @ApiResponse({ status: 400, description: 'Parameter Error' })
  async getIncomeStatement(
    @CurrentUser() user: CurrentUserPayload,
    @Query('year') year: string,
    @Query('month') month: string,
  ) {
    if (!user.companyId) {
      throw new Error('Please Select Company First');
    }

    const query: ReportQueryDto = {
      year: parseInt(year, 10),
      month: parseInt(month, 10),
    };

    return this.reportsService.generateIncomeStatement(user.companyId, query);
  }

  @Get('ledger/:accountId')
  @ApiOperation({ summary: 'General Ledger' })
  @ApiParam({ name: 'accountId', description: 'Account ID' })
  @ApiQuery({ name: 'year', required: true, description: 'Year' })
  @ApiQuery({ name: 'month', required: true, description: 'Month' })
  @ApiResponse({ status: 200, description: 'Get Success' })
  @ApiResponse({ status: 400, description: 'Parameter Error' })
  @ApiResponse({ status: 404, description: 'Account Not Exist' })
  async getLedger(
    @CurrentUser() user: CurrentUserPayload,
    @Param('accountId') accountId: string,
    @Query('year') year: string,
    @Query('month') month: string,
  ) {
    if (!user.companyId) {
      throw new Error('Please Select Company First');
    }

    const query: ReportQueryDto = {
      year: parseInt(year, 10),
      month: parseInt(month, 10),
    };

    return this.reportsService.generateLedger(user.companyId, accountId, query);
  }
}
