import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Req } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.HR, Role.ADMIN)
  create(@Body() createJobDto: CreateJobDto) {
    return this.jobsService.create(createJobDto);
  }

  @Get()
  findAll(@Query('page') page: string, @Query('limit') limit: string) {
    return this.jobsService.findAll(+page || 1, +limit || 10);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.HR, Role.ADMIN)
  update(@Param('id') id: string, @Body() updateJobDto: UpdateJobDto, @Req() req: any) {
    // Note: This relies on an AuthGuard (to be implemented) populating req.user
    const userId = req.user?.id || (updateJobDto as any).hrId; 
    return this.jobsService.update(id, updateJobDto, userId);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.HR, Role.ADMIN)
  remove(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id;
    return this.jobsService.remove(id, userId);
  }
}
