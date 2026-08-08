import React, { useState, useEffect } from 'react';
import { FileText, UploadCloud, Sparkles, CheckCircle2, AlertCircle, RefreshCw, Wand2, Edit3 } from 'lucide-react';
import { apiFetch } from '../services/api';

export const ResumeAnalyzer: React.FC = () => {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // AI Bullet Enhancer State
  const [weakBullet, setWeakBullet] = useState('');
  const [improvedResult, setImprovedResult] = useState<any>(null);
  const [enhancing, setEnhancing] = useState(false);

  const fetchAnalysis = async () => {
    try {
      const data = await apiFetch('/resume/analysis');
      setAnalysis(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setMsg('');
    setError('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await apiFetch('/resume/upload', {
        method: 'POST',
        body: formData,
      });
      setMsg(res.message);
      await fetchAnalysis();
    } catch (err: any) {
      setError(err.message || 'Failed to upload resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleImproveBullet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weakBullet.trim()) return;

    setEnhancing(true);
    try {
      const res = await apiFetch('/resume/improve-bullet', {
        method: 'POST',
        body: JSON.stringify({ bullet_point: weakBullet, target_role: 'Data Scientist' }),
      });
      setImprovedResult(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setEnhancing(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-500">Loading Resume Intelligence Engine...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-7 h-7 text-brand-500" /> Resume Intelligence & ATS
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Parse your PDF/DOCX resume, evaluate ATS compliance scores, and optimize bullet statements with AI.
          </p>
        </div>
      </div>

      {/* Upload Drag & Drop Box */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Upload New Resume</h3>

        {msg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{msg}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-4">
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-brand-500 rounded-2xl p-8 text-center space-y-3 bg-slate-50/50 dark:bg-slate-800/20 transition-colors">
            <UploadCloud className="w-10 h-10 text-brand-500 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Drag and drop your resume file here, or{' '}
                <label className="text-brand-600 dark:text-brand-400 hover:underline cursor-pointer">
                  browse files
                  <input type="file" accept=".pdf,.docx" onChange={handleFileChange} className="hidden" />
                </label>
              </p>
              <p className="text-xs text-slate-400">Supported Formats: PDF, DOCX (Max size: 10MB)</p>
            </div>

            {selectedFile && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-bold">
                <FileText className="w-4 h-4" /> {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-md disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {uploading ? 'Parsing with NLP...' : 'Upload & Parse Resume'}
            <Sparkles className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* ATS Scores Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Resume Score</span>
          <div className="text-4xl font-extrabold text-brand-600 dark:text-brand-400">{analysis?.overall_score || 82} / 100</div>
          <p className="text-xs text-slate-500">Comprehensive score quality</p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">ATS Compatibility</span>
          <div className="text-4xl font-extrabold text-emerald-500">{analysis?.ats_score || 78}%</div>
          <p className="text-xs text-slate-500">Target role keyword density</p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Impact Verbs</span>
          <div className="text-4xl font-extrabold text-indigo-500">{analysis?.impact_score || 72}%</div>
          <p className="text-xs text-slate-500">Quantified metrics & action verbs</p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Formatting Score</span>
          <div className="text-4xl font-extrabold text-violet-500">{analysis?.formatting_score || 88}%</div>
          <p className="text-xs text-slate-500">Section header readability</p>
        </div>
      </div>

      {/* AI Bullet Enhancer Tool */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center font-bold">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Resume Bullet Point Enhancer</h3>
            <p className="text-xs text-slate-500">Paste any weak bullet statement to generate a high-impact, quantified alternative</p>
          </div>
        </div>

        <form onSubmit={handleImproveBullet} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Original Bullet Statement</label>
            <input
              type="text"
              value={weakBullet}
              onChange={e => setWeakBullet(e.target.value)}
              placeholder="e.g., Worked on machine learning model and database."
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!weakBullet.trim() || enhancing}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
          >
            {enhancing ? 'Generating Impact Bullet...' : 'Improve With AI'}
            <Wand2 className="w-4 h-4" />
          </button>
        </form>

        {improvedResult && (
          <div className="p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-3">
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-indigo-200 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200">
              AI Optimized Bullet Point
            </span>
            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
              "{improvedResult.improved}"
            </p>
            <div className="flex items-center gap-4 text-xs text-indigo-700 dark:text-indigo-300 font-medium">
              <span>Action Verb: <b>{improvedResult.action_verb_used}</b></span>
              <span>Estimated Boost: <b>{improvedResult.estimated_impact_boost}</b></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
