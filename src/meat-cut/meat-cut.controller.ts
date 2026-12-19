import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { MeatCutService } from './meat-cut.service';

@Controller('meat-cuts')
export class MeatCutController {
  constructor(private readonly meatCutService: MeatCutService) {}

  @Get()
  search(@Query('search') search?: string) {
    return this.meatCutService.search(search);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.meatCutService.findOne(id);
  }
}