import React, { useEffect, useState } from 'react';
import { GraduationCap, Star, Clock, ExternalLink, Filter, Sparkles } from 'lucide-react';
import { apiFetch } from '../services/api';

export const LearningRecommendations: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSkill, setFilterSkill] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterFree, setFilterFree] = useState<string>('all');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      let params = new URLSearchParams();
      if (filterSkill) params.append('skill', filterSkill);
      if (filterLevel) params.append('level', filterLevel);
      if (filterFree !== 'all') params.append('is_free', filterFree === 'true' ? 'true' : 'false');

      const data = await apiFetch(`/learning/recommendations?${params.toString()}`);
      setCourses(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [filterSkill, filterLevel, filterFree]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <GraduationCap className="w-7 h-7 text-brand-500" /> Learning Recommendation Engine
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Curated course resources prioritized to bridge missing skills on your profile.
        </p>
      </div>

      {/* Filter Controls */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Filter className="w-4 h-4" /> Filters:
          </div>

          <input
            type="text"
            placeholder="Search skill (e.g. PyTorch, Docker)..."
            value={filterSkill}
            onChange={e => setFilterSkill(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
          />

          <select
            value={filterLevel}
            onChange={e => setFilterLevel(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <option value="">All Difficulty Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={filterFree}
            onChange={e => setFilterFree(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <option value="all">Free & Paid</option>
            <option value="true">Free Only</option>
            <option value="false">Paid Only</option>
          </select>
        </div>

        <span className="text-xs font-semibold text-slate-400">{courses.length} courses recommended</span>
      </div>

      {/* Course Cards Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-500">Curating Course Library...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((c) => (
            <div
              key={c.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-brand-500/50 transition-all relative overflow-hidden"
            >
              {c.bridges_skill_gap && (
                <div className="absolute top-0 right-0 px-3 py-1 bg-amber-500 text-slate-900 font-extrabold text-[10px] uppercase rounded-bl-xl shadow-sm flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Bridges Skill Gap
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
                    {c.skill_name}
                  </span>
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${c.is_free ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {c.is_free ? 'FREE' : 'PAID'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">{c.title}</h3>
                <p className="text-xs text-slate-400 font-medium">Provider: {c.provider}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="flex items-center gap-1 font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {c.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {c.duration_hours} hrs
                  </span>
                  <span>{c.level}</span>
                </div>

                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1"
                >
                  Enroll / View Resource <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
