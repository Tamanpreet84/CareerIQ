import React, { useEffect, useState } from 'react';
import { Briefcase, Search, MapPin, DollarSign, Bookmark, CheckCircle2, Filter } from 'lucide-react';
import { apiFetch } from '../services/api';

export const JobSearch: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'search' | 'saved'>('search');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'saved' ? '/jobs/saved' : `/jobs?search=${search}`;
      const data = await apiFetch(endpoint);
      setJobs(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [activeTab, search]);

  const handleToggleSave = async (jobId: number, isSaved: boolean) => {
    try {
      if (isSaved) {
        await apiFetch(`/jobs/${jobId}/save`, { method: 'DELETE' });
      } else {
        await apiFetch(`/jobs/${jobId}/save`, { method: 'POST' });
      }
      setJobs(prev => prev.map(j => j.id === jobId ? { ...j, is_saved: !isSaved } : j));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Briefcase className="w-7 h-7 text-brand-500" /> Job Matching & Saved Opportunities
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Smart job recommendations ranked by candidate skill profile similarity.
        </p>
      </div>

      {/* Tabs & Search Bar */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('search')}
            className={`pb-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'search' ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            All Matching Jobs
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`pb-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'saved' ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Saved Jobs
          </button>
        </div>

        {activeTab === 'search' && (
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, company, or skills..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Job Cards Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-500">Searching Job Index...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobs.length === 0 ? (
            <div className="col-span-2 p-12 text-center text-xs text-slate-500">No jobs found matching search criteria.</div>
          ) : (
            jobs.map((j) => (
              <div
                key={j.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between hover:border-brand-500/50 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-400">{j.company}</span>
                    <button
                      onClick={() => handleToggleSave(j.id, j.is_saved)}
                      className={`p-2 rounded-xl border transition-colors ${
                        j.is_saved
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600'
                      }`}
                      title={j.is_saved ? 'Unsave Job' : 'Save Job'}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{j.title}</h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {j.location}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> ${j.salary_min?.toLocaleString()} - ${j.salary_max?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Match Score</span>
                    <span className="font-extrabold text-emerald-500 text-sm">{j.match_percentage}% Match</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {j.required_skills?.map((sk: string) => (
                      <span key={sk} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        {sk}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => alert(`Application submitted for ${j.title} at ${j.company}!`)}
                    className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
