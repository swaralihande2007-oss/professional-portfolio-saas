import { useEffect, useState } from 'react';
import { GraduationCap, ImagePlus, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const emptyEducation = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startYear: '',
  endYear: '',
};

const ProfileTab = ({ portfolio, onPortfolioUpdate }) => {
  const { updateUserState } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    username: '',
    profilePhoto: '',
    title: '',
    bio: '',
    contactEmail: '',
    location: '',
    education: [],
    socialLinks: {
      github: '',
      linkedin: '',
      twitter: '',
      website: '',
    },
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!portfolio) return;
    setForm({
      name: portfolio.name || '',
      username: portfolio.username || '',
      profilePhoto: portfolio.profilePhoto || '',
      title: portfolio.title || '',
      bio: portfolio.bio || '',
      contactEmail: portfolio.contactEmail || '',
      location: portfolio.location || '',
      education: Array.isArray(portfolio.education) ? portfolio.education : [],
      socialLinks: {
        github: portfolio.socialLinks?.github || '',
        linkedin: portfolio.socialLinks?.linkedin || '',
        twitter: portfolio.socialLinks?.twitter || '',
        website: portfolio.socialLinks?.website || '',
      },
    });
  }, [portfolio]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === 'username'
          ? value
              .toLowerCase()
              .replace(/[^a-z0-9-]/g, '-')
              .replace(/-{2,}/g, '-')
          : value,
    }));
    if (error) setError('');
  };

  const handleSocialChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [name]: value },
    }));
    if (error) setError('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP, or GIF).', 'error');
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      showToast('Image must be 1.5 MB or smaller. Alternatively, paste an image URL.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, profilePhoto: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [...prev.education, { ...emptyEducation }],
    }));
  };

  const handleEducationChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.map((entry, idx) =>
        idx === index ? { ...entry, [field]: value } : entry
      ),
    }));
  };

  const handleRemoveEducation = (index) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Full name is required.');
      return;
    }

    for (const entry of form.education) {
      if (!entry.institution?.trim() || !entry.degree?.trim()) {
        setError('Each education entry must include both an institution and a degree.');
        return;
      }
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        ...form,
        username: form.username.trim().replace(/^-+|-+$/g, ''),
      };
      const data = await apiRequest('/portfolios/me/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      onPortfolioUpdate(data.portfolio);
      if (data.user) {
        updateUserState(data.user);
      }
      showToast('Profile saved successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const initials = (form.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Profile Photo & Basic Info */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Basic Information</h2>
        <p className="mt-1 text-sm text-slate-500">
          This information appears at the top of your public portfolio page.
        </p>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
          {form.profilePhoto ? (
            <img
              src={form.profilePhoto}
              alt={form.name || 'Profile preview'}
              className="h-24 w-24 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl font-bold text-white shadow-sm">
              {initials}
            </div>
          )}

          <div className="flex-1 space-y-3">
            <label htmlFor="profile-photo-url" className="block text-sm font-semibold text-slate-700">
              Profile Photo URL or Upload
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <ImagePlus className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="profile-photo-url"
                  name="profilePhoto"
                  type="url"
                  value={form.profilePhoto.startsWith('data:') ? '' : form.profilePhoto}
                  onChange={handleFieldChange}
                  placeholder="https://example.com/your-photo.jpg"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                <Upload className="h-4 w-4" />
                Upload Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
              {form.profilePhoto && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, profilePhoto: '' }))}
                  className="rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Paste a direct image link or upload a photo (max 1.5 MB).
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-semibold text-slate-700">
              Full Name *
            </label>
            <input
              id="prof-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={handleFieldChange}
              placeholder="Alex Rivera"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="prof-username" className="block text-sm font-semibold text-slate-700">
              Public Username *
            </label>
            <input
              id="prof-username"
              name="username"
              type="text"
              required
              value={form.username}
              onChange={handleFieldChange}
              placeholder="alex-rivera"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="prof-title" className="block text-sm font-semibold text-slate-700">
              Professional Title
            </label>
            <input
              id="prof-title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleFieldChange}
              placeholder="Full Stack Software Engineer"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-sm font-semibold text-slate-700">
              Public Contact Email
            </label>
            <input
              id="prof-email"
              name="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={handleFieldChange}
              placeholder="hello@alexrivera.dev"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-location" className="block text-sm font-semibold text-slate-700">
              Location
            </label>
            <input
              id="prof-location"
              name="location"
              type="text"
              value={form.location}
              onChange={handleFieldChange}
              placeholder="San Francisco, CA (or Remote)"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-bio" className="block text-sm font-semibold text-slate-700">
              Short Bio
            </label>
            <textarea
              id="prof-bio"
              name="bio"
              rows={4}
              maxLength={1500}
              value={form.bio}
              onChange={handleFieldChange}
              placeholder="Write a brief introduction about your background, strengths, and the kind of work you enjoy..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <p className="mt-1 text-right text-xs text-slate-400">{form.bio.length}/1500</p>
          </div>
        </div>
      </section>

      {/* Education Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              Education
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add your degrees, bootcamps, or certifications.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddEducation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <Plus className="h-4 w-4" />
            Add Education
          </button>
        </div>

        {form.education.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
            No education entries added yet. Click &ldquo;Add Education&rdquo; to include your
            academic background.
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {form.education.map((entry, index) => (
              <div
                key={entry._id || index}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Education #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveEducation(index)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Institution *
                    </label>
                    <input
                      type="text"
                      required
                      value={entry.institution}
                      onChange={(e) =>
                        handleEducationChange(index, 'institution', e.target.value)
                      }
                      placeholder="University of California"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Degree / Certificate *
                    </label>
                    <input
                      type="text"
                      required
                      value={entry.degree}
                      onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                      placeholder="B.S. Computer Science"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Field of Study
                    </label>
                    <input
                      type="text"
                      value={entry.fieldOfStudy || ''}
                      onChange={(e) =>
                        handleEducationChange(index, 'fieldOfStudy', e.target.value)
                      }
                      placeholder="Software Engineering"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Start Year
                      </label>
                      <input
                        type="text"
                        value={entry.startYear || ''}
                        onChange={(e) =>
                          handleEducationChange(index, 'startYear', e.target.value)
                        }
                        placeholder="2019"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        End Year
                      </label>
                      <input
                        type="text"
                        value={entry.endYear || ''}
                        onChange={(e) => handleEducationChange(index, 'endYear', e.target.value)}
                        placeholder="2023 or Present"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Social Links */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Social Media &amp; Web Links</h2>
        <p className="mt-1 text-sm text-slate-500">
          Add full URLs starting with https:// so visitors can connect with you.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="social-github" className="block text-sm font-semibold text-slate-700">
              GitHub URL
            </label>
            <input
              id="social-github"
              name="github"
              type="url"
              value={form.socialLinks.github}
              onChange={handleSocialChange}
              placeholder="https://github.com/username"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="social-linkedin" className="block text-sm font-semibold text-slate-700">
              LinkedIn URL
            </label>
            <input
              id="social-linkedin"
              name="linkedin"
              type="url"
              value={form.socialLinks.linkedin}
              onChange={handleSocialChange}
              placeholder="https://linkedin.com/in/username"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="social-twitter" className="block text-sm font-semibold text-slate-700">
              Twitter / X URL
            </label>
            <input
              id="social-twitter"
              name="twitter"
              type="url"
              value={form.socialLinks.twitter}
              onChange={handleSocialChange}
              placeholder="https://x.com/username"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="social-website" className="block text-sm font-semibold text-slate-700">
              Personal Website / Blog
            </label>
            <input
              id="social-website"
              name="website"
              type="url"
              value={form.socialLinks.website}
              onChange={handleSocialChange}
              placeholder="https://yourwebsite.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Profile...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Profile Changes
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ProfileTab;
