import { Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ApplyJobDto } from './dto/apply-job.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { JobStatus, ApplicationStatus } from '@prisma/client';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async apply(applyJobDto: ApplyJobDto) {
    const { jobId, internId } = applyJobDto;

    // 1. Check if job exists and is open
    const job = await this.prisma.jobPosting.findUnique({
      where: { id: jobId },
    });
    if (!job) throw new NotFoundException('Job posting not found');
    if (job.status !== JobStatus.OPEN) {
      throw new BadRequestException('This job posting is no longer open for applications');
    }

    // 2. Check if already applied
    const existing = await this.prisma.application.findUnique({
      where: {
        jobId_internId: { jobId, internId },
      },
    });
    if (existing) {
      throw new ConflictException('You have already applied to this job');
    }

    // 3. Create application
    return this.prisma.application.create({
      data: {
        jobId,
        internId,
        status: ApplicationStatus.APPLIED,
      },
      include: {
        job: true,
      },
    });
  }

  async updateStatus(id: string, updateDto: UpdateApplicationStatusDto, hrId: string) {
    const application = await this.prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!application) throw new NotFoundException('Application not found');
    
    // 4. Verify that the HR person owns the job posting
    if (application.job.hrId !== hrId) {
      throw new ForbiddenException('You can only update applications for your own job postings');
    }

    return this.prisma.application.update({
      where: { id },
      data: { status: updateDto.status },
    });
  }

  async findByIntern(internId: string) {
    return this.prisma.application.findMany({
      where: { internId },
      include: { job: true },
      orderBy: { appliedAt: 'desc' },
    });
  }

  async findByJob(jobId: string, hrId: string) {
    // Verify HR owns the job
    const job = await this.prisma.jobPosting.findUnique({
      where: { id: jobId },
    });
    if (!job || job.hrId !== hrId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.application.findMany({
      where: { jobId },
      include: {
        intern: {
          select: { fullName: true, email: true, profile: true },
        },
      },
      orderBy: { appliedAt: 'desc' },
    });
  }
}
