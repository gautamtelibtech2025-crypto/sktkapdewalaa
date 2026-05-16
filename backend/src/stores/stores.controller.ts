import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { StoresService } from './stores.service';

@ApiTags('stores')
@Controller('stores')
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Public()
  @Get()
  findAll() { return this.storesService.findAll(); }

  @Public()
  @Get(':slugOrId')
  findOne(@Param('slugOrId') slugOrId: string) {
    return this.storesService.findOne(slugOrId);
  }

  @Public()
  @Get(':slug/inventory/:productId')
  getInventory(@Param('slug') slug: string, @Param('productId') productId: string) {
    return this.storesService.getInventory(slug, productId);
  }
}
