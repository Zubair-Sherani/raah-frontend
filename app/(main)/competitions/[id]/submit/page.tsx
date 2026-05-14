'use client';
import { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { CountdownTimer } from '@/components/CountdownTimer';
import { AlertCircle, Upload, CheckCircle2, X, FileVideo, Image as ImageIcon, Music } from 'lucide-react';

type StepId = 1 | 2 | 3;

const STEPS = [
  { id: 1, label: 'Upload Media' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Review & Submit' },
];

function StepIndicator({ current }: { current: StepId }) {
  return (
    <div className="flex items-center gap-0 mb-10">
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center">
          <div
            className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold border-2 transition ${
              current === step.id
                ? 'border-primary bg-primary text-primary-foreground'
                : current > step.id
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-foreground/40'
            }`}
          >
            {current > step.id ? <CheckCircle2 className="w-4 h-4" /> : step.id}
          </div>
          <span className={`ml-2 text-sm ${current === step.id ? 'text-foreground' : 'text-foreground/40'}`}>
            {step.label}
          </span>
          {i < STEPS.length - 1 && (
            <div className={`mx-3 h-px w-12 ${current > step.id ? 'bg-primary' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function FilePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const url = URL.createObjectURL(file);
  const isVideo = file.type.startsWith('video/');
  const isAudio = file.type.startsWith('audio/');
  return (
    <div className="relative group rounded-lg overflow-hidden border border-border">
      {isVideo ? (
        <video src={url} className="w-full h-28 object-cover" muted />
      ) : isAudio ? (
        <div className="w-full h-28 bg-muted flex flex-col items-center justify-center gap-2">
          <Music className="w-8 h-8 text-primary" />
          <p className="text-xs text-foreground/60 truncate max-w-[90%]">{file.name}</p>
        </div>
      ) : (
        <img src={url} alt={file.name} className="w-full h-28 object-cover" />
      )}
      <button
        onClick={onRemove}
        className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
      >
        <X className="w-3.5 h-3.5 text-white" />
      </button>
      <p className="text-[10px] text-center py-1 text-foreground/50 truncate px-1">{file.name}</p>
    </div>
  );
}

export default function SubmitPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [step, setStep] = useState<StepId>(1);
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [taggedLocation, setTaggedLocation] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: comp } = useQuery({
    queryKey: ['competition', id],
    queryFn: async () => (await api.get(`/competitions/${id}`)).data.data,
  });

  const isNearDeadline = comp?.timeRemaining < 86400_000 && comp?.timeRemaining > 0;

  const addFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    setFiles((prev) => [...prev, ...Array.from(newFiles)].slice(0, 10));
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const addHashtag = (input: string) => {
    const tags = input.split(/[\s,#]+/).map((t) => t.trim().toLowerCase()).filter(Boolean);
    setHashtags((prev) => [...new Set([...prev, ...tags])]);
    setHashtagInput('');
  };

  const submit = async () => {
    if (!title.trim()) { setError('Title is required'); return; }
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('competitionId', id!);
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('hashtags', JSON.stringify(hashtags));
      if (taggedLocation.trim()) fd.append('taggedLocation', taggedLocation.trim());
      files.forEach((f) => fd.append('files', f));
      await api.post('/submissions', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDone(true);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Submission failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-400" />
        </div>
        <h2 className="font-display text-3xl mb-2">Entry Submitted!</h2>
        <p className="text-foreground/60 mb-8">Your submission is now live in the competition.</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => router.push(`/competitions/${id}`)}
            className="btn-primary"
          >
            View Competition
          </button>
          <button
            onClick={() => { setDone(false); setStep(1); setFiles([]); setTitle(''); setDescription(''); setHashtags([]); }}
            className="px-4 py-2 rounded-xl border border-border hover:border-primary transition"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-display text-3xl">Submit Your Entry</h1>
        {comp?.title && (
          <span className="text-sm text-foreground/50 hidden md:block">{comp.title}</span>
        )}
      </div>

      {isNearDeadline && comp?.endDate && (
        <div className="mb-6 p-3 rounded-xl border border-yellow-500/30 bg-yellow-500/5 flex items-center gap-2 text-sm text-yellow-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Deadline in <CountdownTimer endDate={comp.endDate} /> — submit now!</span>
        </div>
      )}

      <StepIndicator current={step} />

      {/* Step 1: Media Upload */}
      {step === 1 && (
        <div>
          <h2 className="font-medium text-lg mb-4">Upload your media files</h2>
          <p className="text-sm text-foreground/50 mb-4">
            Video: mp4/mov/webm up to 500MB · Image: jpg/png/webp up to 20MB (max 10) · Audio: mp3/wav up to 50MB
          </p>

          <div
            className="border-2 border-dashed border-border rounded-2xl p-10 text-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
          >
            <Upload className="w-10 h-10 text-foreground/30 mx-auto mb-3" />
            <p className="font-medium">Drop files here or click to browse</p>
            <p className="text-sm text-foreground/40 mt-1">Video, image or audio files</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="video/*,image/*,audio/*"
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {files.map((f, i) => (
                <FilePreview key={i} file={f} onRemove={() => removeFile(i)} />
              ))}
            </div>
          )}

          <div className="flex justify-end mt-6">
            <button
              className="btn-primary"
              onClick={() => setStep(2)}
              disabled={files.length === 0}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <div className="space-y-5">
          <h2 className="font-medium text-lg">Add details</h2>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your entry a title"
              className="input w-full"
              maxLength={100}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell the story behind your entry…"
              className="input w-full"
              rows={4}
              maxLength={2000}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Hashtags</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-sm"
                >
                  #{tag}
                  <button onClick={() => setHashtags((prev) => prev.filter((t) => t !== tag))} className="ml-0.5 hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <input
              value={hashtagInput}
              onChange={(e) => setHashtagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === ',') { e.preventDefault(); addHashtag(hashtagInput); } }}
              placeholder="Type a tag and press Enter or Space"
              className="input w-full"
            />
            <p className="text-xs text-foreground/40 mt-1">Press Enter, Space, or comma to add</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Location (optional)</label>
            <input
              value={taggedLocation}
              onChange={(e) => setTaggedLocation(e.target.value)}
              placeholder="e.g. New York, NY"
              className="input w-full"
            />
          </div>

          {comp?.rules && (
            <div className="p-4 rounded-xl border border-border bg-muted/30">
              <p className="text-sm font-medium mb-1">Competition Rules</p>
              <p className="text-xs text-foreground/60 line-clamp-4">{comp.rules}</p>
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button onClick={() => setStep(1)} className="px-4 py-2 rounded-xl border border-border hover:border-primary transition">
              ← Back
            </button>
            <button className="btn-primary" onClick={() => setStep(3)} disabled={!title.trim()}>
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <div>
          <h2 className="font-medium text-lg mb-6">Review your entry</h2>

          <div className="space-y-4 mb-8">
            <div className="p-4 rounded-xl border border-border bg-card">
              <p className="text-xs text-foreground/50 uppercase tracking-wider mb-1">Files</p>
              <div className="flex flex-wrap gap-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-muted text-sm">
                    {f.type.startsWith('video/') ? <FileVideo className="w-3.5 h-3.5 text-primary" /> :
                      f.type.startsWith('audio/') ? <Music className="w-3.5 h-3.5 text-primary" /> :
                      <ImageIcon className="w-3.5 h-3.5 text-primary" />}
                    <span className="max-w-[120px] truncate">{f.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card">
              <p className="text-xs text-foreground/50 uppercase tracking-wider mb-1">Title</p>
              <p className="font-medium">{title}</p>
            </div>

            {description && (
              <div className="p-4 rounded-xl border border-border bg-card">
                <p className="text-xs text-foreground/50 uppercase tracking-wider mb-1">Description</p>
                <p className="text-sm text-foreground/80 line-clamp-4">{description}</p>
              </div>
            )}

            {hashtags.length > 0 && (
              <div className="p-4 rounded-xl border border-border bg-card">
                <p className="text-xs text-foreground/50 uppercase tracking-wider mb-2">Hashtags</p>
                <div className="flex flex-wrap gap-1.5">
                  {hashtags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">#{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {taggedLocation && (
              <div className="p-4 rounded-xl border border-border bg-card">
                <p className="text-xs text-foreground/50 uppercase tracking-wider mb-1">Location</p>
                <p className="text-sm">{taggedLocation}</p>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl border border-red-500/30 bg-red-500/5 flex items-center gap-2 text-sm text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex justify-between">
            <button onClick={() => setStep(2)} className="px-4 py-2 rounded-xl border border-border hover:border-primary transition">
              ← Back
            </button>
            <button
              className="btn-primary"
              onClick={submit}
              disabled={uploading}
            >
              {uploading ? 'Submitting…' : 'Confirm & Submit'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
