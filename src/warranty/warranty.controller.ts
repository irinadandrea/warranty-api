import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateWarrantyDto } from './dto/create-warranty.dto';
import { UpdateWarrantyDto } from './dto/update-warranty.dto';
import { WarrantyService } from './warranty.service';

type AuthenticatedRequest = Request & {
  user: { sub: string };
};

@ApiTags('warranties')
@ApiBearerAuth()
@Controller('warranties')
@UseGuards(JwtAuthGuard)
export class WarrantyController {
  constructor(private readonly warrantyService: WarrantyService) {}

  @ApiOperation({ summary: 'Crear una garantía' })
  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() createWarrantyDto: CreateWarrantyDto,
  ) {
    return this.warrantyService.create(request.user.sub, createWarrantyDto);
  }

  @ApiOperation({ summary: 'Listar mis garantías' })
  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.warrantyService.findAll(request.user.sub);
  }

  @ApiOperation({ summary: 'Ver una garantía' })
  @Get(':id')
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.warrantyService.findOne(request.user.sub, id);
  }

  @ApiOperation({ summary: 'Actualizar una garantía' })
  @Patch(':id')
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() updateWarrantyDto: UpdateWarrantyDto,
  ) {
    return this.warrantyService.update(
      request.user.sub,
      id,
      updateWarrantyDto,
    );
  }

  @ApiOperation({ summary: 'Borrar mis garantías vencidas' })
  @Delete('expired/cleanup')
  cleanupExpired(@Req() request: AuthenticatedRequest) {
    return this.warrantyService.cleanupExpired(request.user.sub);
  }

  @ApiOperation({ summary: 'Borrar una garantía' })
  @Delete(':id')
  remove(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.warrantyService.remove(request.user.sub, id);
  }
}