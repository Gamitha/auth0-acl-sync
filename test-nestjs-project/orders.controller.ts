import { Controller, Get, Post, Patch, Delete, Param } from '@nestjs/common';
import { RequirePermissions } from '../decorators/permissions.decorator';

@Controller('orders')
export class OrdersController {
  
  @Get()
  @RequirePermissions('orders:read')
  async getAll() {
    return [];
  }

  @Post()
  @RequirePermissions('orders:create')
  async create() {
    return {};
  }

  @Patch(':id')
  @RequirePermissions('orders:update')
  async update(@Param('id') id: number) {
    return {};
  }

  @Delete(':id')
  @RequirePermissions('orders:delete')
  async delete(@Param('id') id: number) {
    return {};
  }
}
