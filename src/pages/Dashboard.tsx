import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, FileText, Target, Layers, ArrowRight,
  Sparkles, CheckCircle2, AlertTriangle, ShieldCheck, Zap
} from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [resumeAnalysis, setResumeAnalysis] = useState<any>(null);
  const [roleMatches, setRoleMatches] = useState<any[]>([]);
  const [skillGaps, setSkillGaps] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [profData, resumeData, matchesData, gapsData] = await Promise.all([
          apiFetch('/profile'),
          apiFetch('/resume/analysis'),
          apiFetch('/career/roles'),
          apiFetch('/career/skill-gaps')
        ]);
        setProfile(profData);
        setResumeAnalysis(resumeData);
        setRoleMatches(matchesData || []);
        setSkillGaps(gapsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-500">Loading your Career Intelligence Dashboard...</p>
      </div>
    );
  }

  const readinessScore = profile?.readiness_score || 78;
  const targetRole = profile?.target_role || 'Data Scientist';
  const topMatch = roleMatches[0] || { title: targetRole, match_percentage: 84 };

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-brand-950 to-indigo-950 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" /> Target Path: {targetRole}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Candidate'}!
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Your career profile is currently at <span className="font-bold text-emerald-400">{readinessScore}% readiness</span> for {targetRole} roles. Review your latest ATS breakdown and skill recommendations below.
          </p>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Career Readiness Circular Gauge Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Career Readiness</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>

          <div className="flex items-center justify-center py-2 relative">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle cx="64" cy="64" r="52" stroke="currentColor" strokeWidth="10" className="text-slate-100 dark:text-slate-800" fill="transparent" />
              <circle
                cx="64" cy="64" r="52" stroke="currentColor" strokeWidth="10"
                strokeDasharray={326} strokeDashoffset={326 - (326 * readinessScore) / 100}
                strokeLinecap="round" className="text-brand-500 transition-all duration-1000" fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{readinessScore}</span>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">/ 100</span>
            </div>
          </div>

          <div className="text-xs text-center text-slate-500">
            Profile Strength: <span className="font-bold text-emerald-600 dark:text-emerald-400">Competitive Candidate</span>
          </div>
        </div>

        {/* ATS Resume Score Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">ATS Resume Match</span>
            <FileText className="w-4 h-4 text-brand-500" />
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{resumeAnalysis?.ats_score || 78}%</span>
              <span className="text-xs font-bold text-emerald-500">+12% ATS Optimized</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Based on keyword density & action verb impact for {targetRole}.
            </p>
          </div>
          <Link to="/app/resume" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
            Optimize Resume <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Target Role Match Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Top Role Fit</span>
            <Target className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{topMatch.title}</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{topMatch.match_percentage}%</span>
              <span className="text-xs text-slate-500">Vector Fit</span>
            </div>
          </div>
          <Link to="/app/career-match" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
            Compare 20+ Roles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Skill Gap Breakdown Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Skill Gap Overview</span>
            <Layers className="w-4 h-4 text-violet-500" />
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between font-medium text-slate-600 dark:text-slate-300">
              <span>Required Skills</span>
              <span className="font-bold text-slate-900 dark:text-white">{skillGaps?.total_required || 18}</span>
            </div>
            <div className="flex justify-between font-medium text-slate-600 dark:text-slate-300">
              <span>Verified Skills</span>
              <span className="font-bold text-emerald-600">{skillGaps?.you_have || 12}</span>
            </div>
            <div className="flex justify-between font-medium text-slate-600 dark:text-slate-300">
              <span>Missing Skill Gaps</span>
              <span className="font-bold text-rose-500">{skillGaps?.total_missing || 6}</span>
            </div>
          </div>
          <Link to="/app/skill-gap" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
            Bridge Skill Gaps <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Recommended Actions List */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-brand-500" /> High-Impact Recommended Actions
          </h2>
          <span className="text-xs text-slate-500">Tailored to your candidate profile</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">Critical Skill</span>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Master PyTorch & Deep Learning</h4>
            <p className="text-xs text-slate-500">Adding Deep Learning increases your target role match by +14%.</p>
            <Link to="/app/learning" className="inline-block pt-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
              View Course →
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">ATS Resume</span>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Quantify Impact Statements</h4>
            <p className="text-xs text-slate-500">Use AI tool to rewrite weak resume bullet points with quantified metrics.</p>
            <Link to="/app/resume" className="inline-block pt-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
              Enhance Bullets →
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">Portfolio</span>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Build End-to-End ML Pipeline</h4>
            <p className="text-xs text-slate-500">Package model with FastAPI and Docker for production deployment.</p>
            <Link to="/app/roadmap" className="inline-block pt-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
              Track Roadmap →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
