import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  FolderGit2,
  Layers,
  RefreshCw,
  Share2,
  User,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProfileTab from '../components/dashboard/ProfileTab';
import SkillsTab from '../components/dashboard/SkillsTab';
import ProjectsTab from '../components/dashboard/ProjectsTab';

const TABS = [
  { id: 'profile', label: 'Profile & Education', icon: User },
  { id: 'skills', label: 'Skills', icon: Layers },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const [copied, setCopied] = useState(false);

  const fetchPortfolio = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/portfolios/me');
      setPortfolio(data.portfolio);
    } catch (err) {
      setError(err.message || 'Failed to load your portfolio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const publicUsername = portfolio?.username || user?.username || '';
  const publicPath = `/u/${publicUsername}`;
  const publicUrl = `${window.location.origin}${publicPath}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      showToast('Public portfolio link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Could not copy link automatically. Please copy it from the box.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm font-medium text-slate-500">Loading your portfolio dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8">
          <h1 className="text-lg font-bold text-rose-900">Unable to load dashboard</h1>
          <p className="mt-2 text-sm text-rose-700">{error}</p>
          <button
            type="button"
            onClick={fetchPortfolio}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Share Portfolio Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Portfolio Dashboard
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Welcome, {portfolio?.name || user?.name}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Update your details anytime. Changes go live immediately on your public link.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              View Live Portfolio
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Shareable URL Bar */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Share2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                Your Public Share URL
              </p>
              <p className="truncate text-sm font-medium text-slate-800">{publicUrl}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Link
              </>
            )}
          </button>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-6 sm:gap-6">
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">Education</p>
            <p className="mt-0.5 text-xl font-bold text-slate-900">
              {portfolio?.education?.length || 0}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">Skills</p>
            <p className="mt-0.5 text-xl font-bold text-slate-900">
              {portfolio?.skills?.length || 0}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">Projects</p>
            <p className="mt-0.5 text-xl font-bold text-slate-900">
              {portfolio?.projects?.length || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="mt-8 border-b border-slate-200">
        <nav aria-label="Dashboard sections" className="-mb-px flex gap-2 overflow-x-auto sm:gap-6">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3.5 text-sm font-semibold transition ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'profile' && (
          <ProfileTab portfolio={portfolio} onPortfolioUpdate={setPortfolio} />
        )}
        {activeTab === 'skills' && (
          <SkillsTab skills={portfolio?.skills || []} onPortfolioUpdate={setPortfolio} />
        )}
        {activeTab === 'projects' && (
          <ProjectsTab projects={portfolio?.projects || []} onPortfolioUpdate={setPortfolio} />
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
