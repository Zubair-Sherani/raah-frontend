'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { AlertCircle, Plus, X } from 'lucide-react';

const CATEGORIES = ['DANCE', 'MUSIC', 'ART', 'COMEDY', 'TALENT', 'FASHION', 'SPORTS', 'OTHER'];
const FORMATS = ['VIDEO', 'IMAGE', 'AUDIO', 'MIXED'];

export default function NewCompetitionPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [submissionFormat, setSubmissionFormat] = useState('VIDEO');
  const [maxSubmissionsPerUser, setMaxSubmissionsPerUser] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [prize, setPrize] = useState('');
  const [rules, setRules] = useState('');
  const [policies, setPolicies] = useState('');
  const [guidelines, setGuidelines] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const addTag = (input: string) => {
    const parsed = input.split(/[\s,]+/).map((t) => t.trim().toLowerCase()).filter(Boolean);
    setTags((prev) => [...new Set([...prev, ...parsed])]);
    setTagInput('');
  };

  const removeTag = (tag: string) => setTags((prev) => prev.filter((t) => t !== tag));

  const validate = () => {
    if (!title.trim()) return 'Title is required';
    if (!description.trim()) return 'Description is required';
    if (!category) return 'Category is required';
    if (!startDate) return 'Start date is required';
    if (!endDate) return 'End date is required';
    if (new Date(endDate) <= new Date(startDate)) return 'End date must be after start date';
    if (new Date(endDate) <= new Date()) return 'End date must be in the future';
    return '';
  };

  const submit = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setSaving(true);
    try {
      const res = await api.post('/competitions', {
        title: title.trim(),
        description: description.trim(),
        category,
        submissionFormat,
        maxSubmissionsPerUser,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        bannerUrl: bannerUrl.trim() || undefined,
        prize: prize.trim() || undefined,
        tags,
        rules: rules.trim() || undefined,
        policies: policies.trim() || undefined,
        guidelines: guidelines.trim() || undefined,
      });
      const id = res.data.data?.id;
      router.push(id ? `/competitions/${id}` : '/competitions');
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to create competition');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-4xl">Create Competition</h1>
        <p className="text-foreground/50 mt-1">Set up your competition and invite everyone to participate.</p>
      </div>

      <div className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Title <span className="text-red-400">*</span>
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Best Dance Reel — Summer 2026"
            className="input w-full"
            maxLength={120}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Description <span className="text-red-400">*</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this competition about? What are participants competing for?"
            className="input w-full"
            rows={4}
            maxLength={2000}
          />
        </div>

        {/* Category + Format row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Category <span className="text-red-400">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input w-full"
            >
              <option value="">Select category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Submission Format</label>
            <select
              value={submissionFormat}
              onChange={(e) => setSubmissionFormat(e.target.value)}
              className="input w-full"
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>{f.charAt(0) + f.slice(1).toLowerCase()}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Dates row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Start Date <span className="text-red-400">*</span>
            </label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">
              End Date (Deadline) <span className="text-red-400">*</span>
            </label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input w-full"
            />
          </div>
        </div>

        {/* Max submissions */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Max entries per person</label>
          <input
            type="number"
            min={1}
            max={10}
            value={maxSubmissionsPerUser}
            onChange={(e) => setMaxSubmissionsPerUser(Math.max(1, parseInt(e.target.value) || 1))}
            className="input w-32"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Tags</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-sm"
              >
                #{tag}
                <button onClick={() => removeTag(tag)} className="hover:text-red-400">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ' || e.key === ',') {
                e.preventDefault();
                addTag(tagInput);
              }
            }}
            placeholder="Type a tag and press Enter"
            className="input w-full"
          />
        </div>

        {/* Prize / Reward */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Reward / Prize (optional)</label>
          <input
            value={prize}
            onChange={(e) => setPrize(e.target.value)}
            placeholder="e.g. $500 cash prize, Feature placement, Certificate…"
            className="input w-full"
          />
        </div>

        {/* Banner URL */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Banner Image URL (optional)</label>
          <input
            value={bannerUrl}
            onChange={(e) => setBannerUrl(e.target.value)}
            placeholder="https://…"
            className="input w-full"
          />
          {bannerUrl && (
            <img src={bannerUrl} alt="banner preview" className="mt-2 rounded-xl h-28 w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
          )}
        </div>

        {/* Rules */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Rules (optional)</label>
          <textarea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            placeholder="List the rules participants must follow…"
            className="input w-full"
            rows={3}
          />
        </div>

        {/* Policies */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Policies (optional)</label>
          <textarea
            value={policies}
            onChange={(e) => setPolicies(e.target.value)}
            placeholder="Content policies, copyright, etc…"
            className="input w-full"
            rows={3}
          />
        </div>

        {/* Guidelines */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Guidelines (optional)</label>
          <textarea
            value={guidelines}
            onChange={(e) => setGuidelines(e.target.value)}
            placeholder="Tips and best practices for participants…"
            className="input w-full"
            rows={3}
          />
        </div>

        {error && (
          <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/5 flex items-center gap-2 text-sm text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            onClick={submit}
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Creating…' : 'Create Competition'}
          </button>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 rounded-xl border border-border hover:border-primary transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
