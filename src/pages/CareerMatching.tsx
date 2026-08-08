import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, DollarSign, Layers, ArrowRight, CheckCircle2, X } from 'lucide-react';
import { apiFetch } from '../services/api';

export const CareerMatching: React.FC = () => {
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoleDetail, setSelectedRoleDetail] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await apiFetch('/career/roles');
        setRoles(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const handleOpenDetail = async (roleId: number) => {
    setLoadingDetail(true);
    try {
      const data = await apiFetch(`/career/roles/${roleId}`);
      setSelectedRoleDetail(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDetail(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-500">Calculating Cosine Role Similarity Matrix...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Target className="w-7 h-7 text-brand-500" /> Career Matching Engine
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Candidate skills are compared against 20+ top tech & analytics career categories via Cosine Similarity vector matching.
        </p>
      </div>

      {/* Role Match Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((r) => (
          <div
            key={r.role_id}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-brand-500/50 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
                  {r.category}
                </span>
                <span className="text-xs font-bold text-emerald-500 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> {r.demand_level}
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{r.title}</h3>

              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-4xl font-extrabold text-brand-600 dark:text-brand-400">{r.match_percentage}%</span>
                <span className="text-xs text-slate-400 font-semibold">Match Score</span>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Median Salary</span>
                <span className="font-bold text-slate-900 dark:text-white">${r.avg_salary_median?.toLocaleString()} / yr</span>
              </div>
              <div className="flex justify-between">
                <span>Skills Verified</span>
                <span className="font-bold text-slate-900 dark:text-white">{r.matching_skills_count} of {r.total_required_skills_count}</span>
              </div>

              <button
                onClick={() => handleOpenDetail(r.role_id)}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 text-slate-800 dark:text-slate-200 font-bold transition-all text-xs flex items-center justify-center gap-1"
              >
                View Role Details & Skill Gap <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Role Detail Modal */}
      {selectedRoleDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setSelectedRoleDetail(null)}
              className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">{selectedRoleDetail.category}</span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{selectedRoleDetail.title}</h2>
              <p className="text-xs text-slate-500 leading-relaxed">{selectedRoleDetail.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400">Salary Range</span>
                <p className="font-bold text-slate-900 dark:text-white text-sm">${selectedRoleDetail.avg_salary_min?.toLocaleString()} - ${selectedRoleDetail.avg_salary_max?.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-slate-400">Experience Required</span>
                <p className="font-bold text-slate-900 dark:text-white text-sm">{selectedRoleDetail.experience_required}</p>
              </div>
            </div>

            {/* Critical Skill Gaps */}
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">Critical Skill Gaps to Bridge</h4>
              <div className="space-y-2">
                {selectedRoleDetail.skill_gap_analysis?.critical_gaps?.map((g: any) => (
                  <div key={g.skill_name} className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-rose-700 dark:text-rose-300">
                      <span>{g.skill_name}</span>
                      <span>Critical Priority</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{g.why_it_matters}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
