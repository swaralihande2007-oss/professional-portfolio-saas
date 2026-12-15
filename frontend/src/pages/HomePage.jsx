import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FolderGit2,
  Globe,
  Layers,
  Lock,
  Share2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: UserCheck,
    title: 'Complete Profile Builder',
    description:
      'Add your photo, headline, bio, education history, contact email, and social links in one organized workspace.',
  },
  {
    icon: Layers,
    title: 'Skills Management',
    description:
      'Highlight your core technical and creative skills with categorized badges that visitors can scan effortlessly.',
  },
  {
    icon: FolderGit2,
    title: 'Project Showcase',
    description:
      'Add, edit, and organize your best work with descriptions, technology tags, and direct live or repository links.',
  },
  {
    icon: Globe,
    title: 'Unique Public URL',
    description:
      'Get a dedicated public link powered by your username that anyone can view without creating an account.',
  },
  {
    icon: Share2,
    title: 'Instant Sharing',
    description:
      'Copy your portfolio URL with one click and paste it into resumes, job applications, LinkedIn, or social bios.',
  },
  {
    icon: Lock,
    title: 'Secure Authentication',
    description:
      'Your account is protected with bcrypt password hashing and JWT authentication so only you can edit your portfolio.',
  },
];

const steps = [
  {
    step: '01',
    title: 'Create your free account',
    description: 'Sign up in seconds and claim your unique username for your public portfolio link.',
  },
  {
    step: '02',
    title: 'Add profile, skills & projects',
    description: 'Use the clean dashboard to fill in your experience, education, skills, and projects.',
  },
  {
    step: '03',
    title: 'Share your portfolio URL',
    description: 'Publish changes immediately and share your responsive portfolio page anywhere.',
  },
];

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                Simple, fast, and built for modern professionals
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Build &amp; share your{' '}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  professional portfolio
                </span>{' '}
                in minutes.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
                Manage your profile, education, skills, and projects from one clean dashboard — and
                get a responsive public portfolio link you can share with recruiters and clients.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700"
                    >
                      Go to Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/u/${user.username}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      View My Portfolio
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700"
                    >
                      Create Your Portfolio
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Log In to Manage
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Unique public URL
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Mobile responsive
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Instant updates
                </span>
              </div>
            </div>

            {/* Visual Portfolio Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-200/60">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-rose-400" />
                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    foliocraft.app/u/alex-rivera
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-sm">
                    AR
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Alex Rivera</h2>
                    <p className="text-sm font-medium text-indigo-600">Full Stack Web Developer</p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  Building clean, accessible web applications with React, Node.js, and MongoDB.
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {['React', 'Tailwind CSS', 'Node.js', 'MongoDB', 'TypeScript'].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="mt-5 space-y-2.5">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">
                        CloudTask Workspace
                      </span>
                      <span className="text-xs font-medium text-indigo-600">Live Demo ↗</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Team collaboration dashboard with real-time task boards and analytics.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">
                        DevMetrics API
                      </span>
                      <span className="text-xs font-medium text-indigo-600">GitHub ↗</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      RESTful analytics service built with Express, JWT auth, and MongoDB.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything you need to stand out
          </h2>
          <p className="mt-4 text-base text-slate-600">
            No bloated templates or complicated builders. Focus on presenting your work clearly.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              From signup to live link in three steps
            </h2>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((item) => (
              <div key={item.step} className="relative rounded-2xl bg-slate-50 p-6">
                <span className="text-xs font-extrabold tracking-wider text-indigo-600">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to launch your portfolio?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
            Create your account now, customize your profile and projects, and share your unique link
            with the world.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
