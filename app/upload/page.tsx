import ResumeUpload from "@/components/ResumeUpload";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Upload Resume — Job Board",
};

// In production this would come from Supabase Auth session.
// Using a stable demo ID so the mock flow is consistent.
const DEMO_USER_ID = "demo-user-00000000-0000-0000-0000-000000000001";

export default function UploadPage() {
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="relative overflow-hidden border-b border-white/[0.07]">
        <div className="pointer-events-none absolute -top-24 -left-24 w-[380px] h-[380px] rounded-full bg-violet-700/15 blur-[100px]" />

        <div className="relative max-w-4xl mx-auto px-6 py-12">
          <nav className="flex items-center gap-2 text-xs text-white/35 mb-6">
            <Link href="/" className="hover:text-white/60 transition-colors">Job Board</Link>
            <span>/</span>
            <span className="text-white/55">Upload Resume</span>
          </nav>

          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Upload Your{" "}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              Resume
            </span>
          </h1>
          <p className="text-white/45 text-sm mt-2 max-w-md">
            Your file is stored securely on AWS S3 and linked to your profile.
            Recruiters can access it when reviewing your applications.
          </p>
        </div>
      </header>

      {/* Upload card */}
      <section className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-2xl p-8">
          {/* How it works */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8 pb-8 border-b border-white/[0.06]">
            {[
              { step: "01", label: "Select file", desc: "Pick a PDF or Word doc from your device or drag it in." },
              { step: "02", label: "Secure upload", desc: "File goes directly to S3 via a signed URL — credentials stay server-side." },
              { step: "03", label: "Profile updated", desc: "We patch your profile's resume_url in Supabase automatically." },
            ].map((s) => (
              <div key={s.step} className="flex gap-3 flex-1">
                <span className="text-xs font-bold text-violet-500/60 mt-0.5 w-5 shrink-0">{s.step}</span>
                <div>
                  <p className="text-xs font-semibold text-white/70">{s.label}</p>
                  <p className="text-xs text-white/35 mt-0.5 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <ResumeUpload userId={DEMO_USER_ID} />
        </div>

        <p className="text-xs text-white/20 mt-4 text-center">
          In production, pass the authenticated <code className="text-white/35">userId</code> from your Supabase Auth session.
        </p>
      </section>
    </main>
  );
}
