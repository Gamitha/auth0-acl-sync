import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { RequirePermissions } from '../decorators/permissions.decorator';

@Controller('users')
export class UsersController {
  
  @Get()
  @RequirePermissions('users:read', 'users:list')
  async findAll() {
    return [];
  }

  @Get(':id')
  @RequirePermissions('users:read')
  async findOne(@Param('id') id: string) {
    return {};
  }

  @Post()
  @RequirePermissions('users:create')
  async create(@Body() createUserDto: any) {
    return {};
  }

  @Put(':id')
  @RequirePermissions('users:update')
  async update(@Param('id') id: string, @Body() updateUserDto: any) {
    return {};
  }

  @Delete(':id')
  @RequirePermissions('users:delete', 'users:manage')
  async remove(@Param('id') id: string) {
    return {};
  }
}
