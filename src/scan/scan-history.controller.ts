import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Req, UseGuards } from '@nestjs/common';
import { ScanService } from './scan.service';
import { UpdateScanDto } from './update-scan.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('users/me/scans')
export class ScanHistoryController {
  constructor(private readonly scanService: ScanService) {}

  // 내 스캔 기록 (최신순)
  @Get()
  findMine(@Req() req: AuthRequest) {
    return this.scanService.findMine(req.user.sub);
  }

  // 잘못 읽은 값 고치기, 인식 실패 시 직접 입력
  @Patch(':id')
  update(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateScanDto) {
    return this.scanService.update(req.user.sub, id, dto);
  }

  // 스캔 기록 삭제
  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.scanService.remove(req.user.sub, id);
  }
}