import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Briefcase,
  Check,
  ExternalLink,
  FolderGit2,
  Github,
  Globe,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Pencil,
  Share2,
  Twitter,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PublicPortfolioPage = () => {
  const { identifier } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadPortfolio = async () => {
      setLoading(true);
      setNotFound(false);
      setError('');

      try {
        const data = await apiRequest(`/portfolios/public/${encodeURIComponent(identifier)}`);
        if (!ignore) {
          setPortfolio(data.portfolio);
          document.title = `${data.portfolio.name} — Portfolio`;
        }
      } catch (err) {
        if (!ignore) {
          if (err.status === 404) {
            setNotFound(true);
          } else {
            setError(err.message || 'Unable to load portfolio.');
          }
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadPortfolio();

    return () => {
      ignore = true;
      document.title = 'FolioCraft — Professional Portfolio Builder';
    };
  }, [identifier]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast('Portfolio link copied!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Could not copy URL.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm font-medium text-slate-500">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-extrabold text-slate-900">Portfolio Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            We couldn&apos;t find a portfolio matching &ldquo;{identifier}&rdquo;. Check the link
            or create your own portfolio today.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Go Home
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Build Your Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-center">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <p className="text-sm font-semibold text-rose-800">{error || 'Something went wrong.'}</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && (user.id === portfolio.user || user.username === portfolio.username);
  const initials = (portfolio.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const socialItems = [
    { key: 'github', label: 'GitHub', url: portfolio.socialLinks?.github, icon: Github },
    { key: 'linkedin', label: 'LinkedIn', url: portfolio.socialLinks?.linkedin, icon: Linkedin },
    { key: 'twitter', label: 'Twitter / X', url: portfolio.socialLinks?.twitter, icon: Twitter },
    { key: 'website', label: 'Website', url: portfolio.socialLinks?.website, icon: Globe },
  ].filter((item) => Boolean(item.url));

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-indigo-600"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Briefcase className="h-4 w-4" />
            </span>
            <span>FolioCraft</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  Share
                </>
              )}
            </button>

            {isOwner ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 sm:text-sm"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Portfolio
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex items-center rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
              >
                Create Yours
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Hero / Profile Card */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 sm:h-36" />

          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                {portfolio.profilePhoto ? (
                  <img
                    src={portfolio.profilePhoto}
                    alt={portfolio.name}
                    className="h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-md sm:h-32 sm:w-32"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-indigo-600 to-violet-600 text-3xl font-extrabold text-white shadow-md sm:h-32 sm:w-32">
                    {initials}
                  </div>
                )}

                <div className="sm:pb-1">
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {portfolio.name}
                  </h1>
                  {portfolio.title && (
                    <p className="mt-1 text-base font-semibold text-indigo-600 sm:text-lg">
                      {portfolio.title}
                    </p>
                  )}
                  {portfolio.location && (
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {portfolio.location}
                    </p>
                  )}
                </div>
              </div>

              {portfolio.contactEmail && (
                <a
                  href={`mailto:${portfolio.contactEmail}`}
                  className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:self-end"
                >
                  <Mail className="h-4 w-4" />
                  Contact Me
                </a>
              )}
            </div>

            {portfolio.bio ? (
              <p className="mt-6 max-w-3xl whitespace-pre-line text-base leading-relaxed text-slate-600">
                {portfolio.bio}
              </p>
            ) : (
              <p className="mt-6 text-sm italic text-slate-400">
                No bio added yet.
              </p>
            )}

            {(socialItems.length > 0 || portfolio.contactEmail) && (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
                {portfolio.contactEmail && (
                  <a
                    href={`mailto:${portfolio.contactEmail}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <Mail className="h-4 w-4" />
                    {portfolio.contactEmail}
                  </a>
                )}

                {socialItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.key}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Skills Section */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-slate-900">
            <Layers className="h-5 w-5 text-indigo-600" />
            Skills
          </h2>

          {portfolio.skills?.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-2.5">
              {portfolio.skills.map((skill) => (
                <div
                  key={skill._id}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
                >
                  <span className="font-semibold text-slate-800">{skill.name}</span>
                  {skill.category && (
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-indigo-600 ring-1 ring-slate-200/80">
                      {skill.category}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No skills listed yet.</p>
          )}
        </section>

        {/* Projects Section */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-slate-900">
            <FolderGit2 className="h-5 w-5 text-indigo-600" />
            Featured Projects
          </h2>

          {portfolio.projects?.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {portfolio.projects.map((project) => (
                <article
                  key={project._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition hover:border-indigo-200 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{project.title}</h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {project.description}
                    </p>

                    {project.technologies?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.technologies.map((tech, idx) => (
                          <span
                            key={`${project._id}-${idx}`}
                            className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {project.projectLink && (
                    <div className="mt-5 border-t border-slate-200/70 pt-4">
                      <a
                        href={project.projectLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        View Project
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No projects added yet.</p>
          )}
        </section>

        {/* Education Section */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-slate-900">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            Education
          </h2>

          {portfolio.education?.length > 0 ? (
            <div className="mt-6 space-y-4">
              {portfolio.education.map((entry, idx) => (
                <div
                  key={entry._id || idx}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{entry.institution}</h3>
                    <p className="mt-0.5 text-sm font-medium text-slate-700">
                      {entry.degree}
                      {entry.fieldOfStudy ? ` · ${entry.fieldOfStudy}` : ''}
                    </p>
                  </div>
                  {(entry.startYear || entry.endYear) && (
                    <span className="inline-flex shrink-0 self-start rounded-lg bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 sm:self-center">
                      {entry.startYear || '—'} – {entry.endYear || 'Present'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No education history listed yet.</p>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        Powered by{' '}
        <Link to="/" className="font-semibold text-indigo-600 hover:text-indigo-700">
          FolioCraft
        </Link>
      </footer>
    </div>
  );
};

export default PublicPortfolioPage;
