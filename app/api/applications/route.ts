import { NextResponse } from 'next/server';
import { db, type Application } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let applications: Application[] = [];
  
  if (user.role === 'seeker') {
    applications = await db.getApplicationsForUser(user.id);
  } else if (user.role === 'recruiter') {
    // Recruiter gets applications for all their jobs
    const myJobs = (await db.getJobs()).filter(j => j.recruiterId === user.id);
    const jobIds = myJobs.map(j => j.id);
    applications = (await db.getApplications()).filter(a => jobIds.includes(a.jobId));
  }

  return NextResponse.json(applications);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'seeker') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { jobId, resumeUrl } = body;
    
    if (!jobId || !resumeUrl) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const job = await db.getJobById(jobId);
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const application = await db.createApplication({
      jobId,
      seekerId: user.id,
      resumeUrl
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
