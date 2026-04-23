import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { JobStatus } from '@prisma/client';

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async create(createJobDto: CreateJobDto) {
    return this.prisma.jobPosting.create({
      data: createJobDto,
    });
  }

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    const [total, jobs] = await Promise.all([
      this.prisma.jobPosting.count({ where: { status: JobStatus.OPEN } }),
      this.prisma.jobPosting.findMany({
        where: { status: JobStatus.OPEN },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          hr: {
            select: { fullName: true, email: true },
          },
        },
      }),
    ]);

    return {
      data: jobs,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const job = await this.prisma.jobPosting.findUnique({
      where: { id },
      include: { hr: true },
    });
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async update(id: string, updateJobDto: UpdateJobDto, userId: string) {
    const job = await this.findOne(id);
    if (job.hrId !== userId) {
      throw new ForbiddenException('You can only update your own job postings');
    }
    return this.prisma.jobPosting.update({
      where: { id },
      data: updateJobDto,
    });
  }

  async remove(id: string, userId: string) {
    const job = await this.findOne(id);
    if (job.hrId !== userId) {
      throw new ForbiddenException('You can only close your own job postings');
    }
    return this.prisma.jobPosting.update({
      where: { id },
      data: { status: JobStatus.CLOSED },
    });
  }
}
