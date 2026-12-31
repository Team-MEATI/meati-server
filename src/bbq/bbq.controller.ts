import {
  Controller,
  Get,
  Param,
  ParseBoolPipe,
  ParseEnumPipe,
  ParseFloatPipe,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { BbqService } from './bbq.service';
import { Hotplate } from './bbq-spot.entity';

@Controller('bbq-spots')
export class BbqController {
  constructor(private readonly bbqService: BbqService) {}

  @Get()
  findAll(
    @Query('lat', new ParseFloatPipe({ optional: true })) lat?: number,
    @Query('lng', new ParseFloatPipe({ optional: true })) lng?: number,
    @Query('radius', new ParseIntPipe({ optional: true })) radius?: number,
    @Query('search') search?: string,
    @Query('hotplate', new ParseEnumPipe(Hotplate, { optional: true })) hotplate?: Hotplate,
    @Query('accessible', new ParseBoolPipe({ optional: true })) accessible?: boolean,
  ) {
    return this.bbqService.findAll({ lat, lng, radius, search, hotplate, accessible });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bbqService.findOne(id);
  }
}
