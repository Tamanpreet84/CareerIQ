import React, { useEffect, useState } from 'react';
import { Layers, AlertOctagon, AlertTriangle, CheckCircle2, Clock, BookOpen, ArrowRight } from 'lucide-react';
import { apiFetch } from '../services/api';
import { Link } from 'react-router-dom';

export const SkillGapAnalysis: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGaps = async () => {
      try {
        const res = await apiFetch('/career/skill-gaps');
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchGaps();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-500">Analyzing Target Role Skill Taxonomies...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Layers className="w-7 h-7 text-brand-500" /> Skill Gap Matrix
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Detailed skill comparison for target role: <span className="font-bold text-slate-900 dark:text-white">{data?.target_role || 'Data Scientist'}</span>.
        </p>
      </div>

      {/* Overview Stat Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Required Skills</span>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{data?.total_required} Skills</div>
        </div>
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Skills You Have</span>
          <div className="text-3xl font-extrabold text-emerald-500">{data?.you_have} Verified</div>
        </div>
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Missing Skill Gaps</span>
          <div className="text-3xl font-extrabold text-rose-500">{data?.total_missing} Gaps</div>
        </div>
      </div>

      {/* Critical Gaps Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <AlertOctagon className="w-5 h-5 text-rose-500" /> Critical Skill Gaps
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data?.critical_gaps?.length === 0 ? (
            <p className="text-xs text-slate-500">No critical skill gaps identified!</p>
          ) : (
            data?.critical_gaps?.map((g: any) => (
              <div key={g.skill_name} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900 dark:text-white">{g.skill_name}</span>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                    Critical Gap
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{g.why_it_matters}</p>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="text-slate-400 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Est. {g.estimated_learning_hours} hrs</span>
                  <Link to="/app/learning" className="font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
                    Recommend Courses <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Important Gaps Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" /> Important Skill Gaps
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data?.important_gaps?.map((g: any) => (
            <div key={g.skill_name} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-slate-900 dark:text-white">{g.skill_name}</span>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                  Important Gap
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{g.why_it_matters}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
