import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('q');
  
  let jobs = await db.getJobs();
  
  if (search) {
    const lowerSearch = search.toLowerCase();
    jobs = jobs.filter(j => 
      j.title.toLowerCase().includes(lowerSearch) || 
      j.company.toLowerCase().includes(lowerSearch) ||
      j.location.toLowerCase().includes(lowerSearch)
    );
  }

  return NextResponse.json(jobs);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== 'recruiter') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const newJob = await db.createJob({
      ...body,
      recruiterId: user.id,
      status: 'open',
    });
    return NextResponse.json(newJob, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
