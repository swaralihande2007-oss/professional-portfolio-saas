import { useState } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = ['Frontend', 'Backend', 'Database', 'Design', 'DevOps', 'Mobile', 'General'];

const SkillsTab = ({ skills, onPortfolioUpdate }) => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Frontend');
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a skill name.');
      return;
    }

    setAdding(true);
    setError('');

    try {
      const data = await apiRequest('/portfolios/me/skills', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), category }),
      });
      onPortfolioUpdate(data.portfolio);
      setName('');
      showToast('Skill added!');
    } catch (err) {
      setError(err.message || 'Failed to add skill.');
      showToast(err.message || 'Failed to add skill.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteSkill = async (skillId, skillName) => {
    setDeletingId(skillId);
    try {
      const data = await apiRequest(`/portfolios/me/skills/${skillId}`, {
        method: 'DELETE',
      });
      onPortfolioUpdate(data.portfolio);
      showToast(`Removed "${skillName}".`);
    } catch (err) {
      showToast(err.message || 'Failed to delete skill.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Add a New Skill</h2>
        <p className="mt-1 text-sm text-slate-500">
          Highlight technologies, tools, and domain expertise on your public portfolio.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleAddSkill} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="skill-name" className="sr-only">
              Skill Name
            </label>
            <input
              id="skill-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., React, Node.js, UI Design, PostgreSQL"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:w-44">
            <label htmlFor="skill-category" className="sr-only">
              Category
            </label>
            <select
              id="skill-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Add Skill
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Your Skills ({skills.length})
          </h3>
        </div>

        {skills.length === 0 ? (
          <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
            <Sparkles className="h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700">No skills added yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Use the form above to add your first skill.
            </p>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2.5">
            {skills.map((skill) => {
              const isDeleting = deletingId === skill._id;
              return (
                <div
                  key={skill._id}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm transition hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  <span className="font-semibold text-slate-800">{skill.name}</span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-500 ring-1 ring-slate-200/80">
                    {skill.category || 'General'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(skill._id, skill.name)}
                    disabled={isDeleting}
                    aria-label={`Remove ${skill.name}`}
                    className="ml-1 rounded-lg p-1 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600 disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <X className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default SkillsTab;
