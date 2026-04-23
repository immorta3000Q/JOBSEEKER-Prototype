import { getSupabaseClient } from './supabase';

// Define our types
export type UserRole = 'seeker' | 'recruiter';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Mock password
  role: UserRole;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  description: string;
  recruiterId: string;
  status: 'open' | 'closed';
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  seekerId: string;
  resumeUrl: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  appliedAt: string;
}

// --- DEMO FALLBACK DATA ---
const DEMO_DB: { users: User[], jobs: Job[], applications: Application[] } = {
  users: [
    { id: 'u1', name: 'Alice Seeker', email: 'alice@example.com', role: 'seeker', password: 'password' },
    { id: 'u2', name: 'Bob Recruiter', email: 'bob@example.com', role: 'recruiter', password: 'password' },
  ],
  jobs: [
    {
      id: 'j1',
      title: 'Frontend Developer',
      company: 'Tech Corp',
      location: 'Remote',
      type: 'Full-time',
      description: 'Looking for a skilled React/Next.js developer to join our team.',
      recruiterId: 'u2',
      status: 'open',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'j2',
      title: 'Backend Engineer',
      company: 'Data Systems Inc',
      location: 'New York, NY',
      type: 'Contract',
      description: 'Node.js expert needed for a 6-month contract.',
      recruiterId: 'u2',
      status: 'open',
      createdAt: new Date().toISOString(),
    }
  ],
  applications: []
};

// Helpers
export const db = {
  getUsers: async (): Promise<User[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.users;
    const { data } = await supabase.from('users').select('*');
    return data || [];
  },
  
  getUserByEmail: async (email: string): Promise<User | undefined> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.users.find(u => u.email === email);
    const { data } = await supabase.from('users').select('*').eq('email', email).single();
    return data || undefined;
  },
  
  getUserById: async (id: string): Promise<User | undefined> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.users.find(u => u.id === id);
    const { data } = await supabase.from('users').select('*').eq('id', id).single();
    return data || undefined;
  },

  updateUser: async (id: string, updates: Partial<User>): Promise<User | null> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      const user = DEMO_DB.users.find(u => u.id === id);
      if (user) Object.assign(user, updates);
      return user || null;
    }
    const { data, error } = await supabase.from('users').update(updates).eq('id', id).select().single();
    if (error) {
      console.error("Error updating user:", error);
      return null;
    }
    return data;
  },
  
  getJobs: async (): Promise<Job[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.jobs;
    const { data, error } = await supabase.from('jobs').select('*');
    if (error) console.error("Error fetching jobs:", error);
    return data || [];
  },
  
  getJobById: async (id: string): Promise<Job | undefined> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.jobs.find(j => j.id === id);
    const { data } = await supabase.from('jobs').select('*').eq('id', id).single();
    return data || undefined;
  },
  
  createJob: async (job: Omit<Job, 'id' | 'createdAt'>): Promise<Job | null> => {
    const newJob = {
      ...job,
      id: `j${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const supabase = getSupabaseClient();
    if (!supabase) {
      DEMO_DB.jobs.push(newJob as Job);
      return newJob as Job;
    }
    const { data, error } = await supabase.from('jobs').insert([newJob]).select().single();
    if (error) {
      console.error("Error creating job:", error);
      return null;
    }
    return data;
  },
  
  getApplications: async (): Promise<Application[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.applications;
    const { data } = await supabase.from('applications').select('*');
    return data || [];
  },
  
  getApplicationsForJob: async (jobId: string): Promise<Application[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.applications.filter(a => a.jobId === jobId);
    const { data } = await supabase.from('applications').select('*').eq('jobId', jobId);
    return data || [];
  },
  
  getApplicationsForUser: async (seekerId: string): Promise<Application[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) return DEMO_DB.applications.filter(a => a.seekerId === seekerId);
    const { data } = await supabase.from('applications').select('*').eq('seekerId', seekerId);
    return data || [];
  },
  
  createApplication: async (application: Omit<Application, 'id' | 'appliedAt' | 'status'>): Promise<Application | null> => {
    const newApp = {
      ...application,
      id: `a${Date.now()}`,
      status: 'pending',
      appliedAt: new Date().toISOString()
    };
    const supabase = getSupabaseClient();
    if (!supabase) {
      DEMO_DB.applications.push(newApp as Application);
      return newApp as Application;
    }
    const { data, error } = await supabase.from('applications').insert([newApp]).select().single();
    if (error) {
      console.error("Error creating application:", error);
      return null;
    }
    return data;
  },
  
  updateApplicationStatus: async (id: string, status: Application['status']): Promise<Application | null> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      const app = DEMO_DB.applications.find(a => a.id === id);
      if (app) app.status = status;
      return app || null;
    }
    const { data, error } = await supabase.from('applications').update({ status }).eq('id', id).select().single();
    if (error) {
      console.error("Error updating application:", error);
      return null;
    }
    return data;
  }
};
