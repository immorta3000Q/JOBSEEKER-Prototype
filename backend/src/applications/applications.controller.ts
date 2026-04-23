import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { ApplyJobDto } from './dto/apply-job.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.INTERN)
  apply(@Body() applyJobDto: ApplyJobDto, @Req() req: any) {
    // For verification purposes, we use the internId from body or mocked req.user
    const internId = req.user?.id || applyJobDto.internId;
    return this.applicationsService.apply({ ...applyJobDto, internId });
  }

  @Get('me')
  @UseGuards(RolesGuard)
  @Roles(Role.INTERN)
  getMyApplications(@Req() req: any) {
    // Mock user for testing if needed
    const internId = req.user?.id || 'mock-intern-id';
    return this.applicationsService.findByIntern(internId);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(Role.HR, Role.ADMIN)
  updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateApplicationStatusDto,
    @Req() req: any
  ) {
    const hrId = req.user?.id || 'mock-hr-id';
    return this.applicationsService.updateStatus(id, updateDto, hrId);
  }

  @Get('job/:jobId')
  @UseGuards(RolesGuard)
  @Roles(Role.HR, Role.ADMIN)
  getJobApplications(@Param('jobId') jobId: string, @Req() req: any) {
    const hrId = req.user?.id || 'mock-hr-id';
    return this.applicationsService.findByJob(jobId, hrId);
  }
}
