import { Controller, Get, Param, ParseEnumPipe, ParseFloatPipe, ParseIntPipe, Query } from '@nestjs/common';
import { MeatCutService } from './meat-cut.service';
import { Doneness } from './doneness.enum';
import { CookingTool } from './cooking-tool.enum';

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

  @Get(':id/timer-guide')
  getTimerGuide(
    @Param('id', ParseIntPipe) id: number,
    @Query('thickness', ParseFloatPipe) thickness: number,
    @Query('doneness', new ParseEnumPipe(Doneness)) doneness: Doneness,
    @Query('tool', new ParseEnumPipe(CookingTool, { optional: true })) tool?: CookingTool,
  ) {
    return this.meatCutService.getTimerGuide(id, thickness, doneness, tool);
  }
}
