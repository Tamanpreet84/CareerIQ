import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, ArrowRight, FileText, Target, Layers, DollarSign,
  GraduationCap, Bot, ShieldCheck, CheckCircle2, TrendingUp, Cpu
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 lg:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-400 text-xs font-bold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen AI Career Intelligence
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Build the career you're <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">actually qualified for</span>.
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
            CareerIQ analyzes your resume, skills, experience, and goals to show you where you stand, what you're missing, and exactly what to do next.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-600/25 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              Analyze My Resume
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all flex items-center justify-center"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Hero Analytics Graphic Mockup */}
        <div className="mt-16 max-w-5xl mx-auto rounded-3xl p-4 sm:p-6 bg-slate-900 text-white shadow-2xl border border-slate-800 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />

          {/* Graphic Dashboard Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-rose-500" />
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="ml-2 text-xs font-mono text-slate-400">CareerIQ Analytics Engine v1.0</span>
            </div>
            <span className="text-xs px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 font-medium">Live ML Match Engine</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {/* Metric 1 */}
            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Career Readiness Score</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-white">82</span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
              <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-brand-500 to-emerald-400 h-full w-[82%]" />
              </div>
              <p className="text-[11px] text-slate-400">Target Role: Data Scientist</p>
            </div>

            {/* Metric 2 */}
            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>ATS Resume Match</span>
                <FileText className="w-4 h-4 text-brand-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-white">86%</span>
                <span className="text-xs text-emerald-400 font-semibold">+14% AI Optimized</span>
              </div>
              <div className="text-xs text-slate-300 space-y-1">
                <div className="flex justify-between"><span>Keywords Match</span><span className="text-emerald-400">92%</span></div>
                <div className="flex justify-between"><span>Impact Verbs</span><span className="text-brand-400">84%</span></div>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Skill Gap Breakdown</span>
                <Layers className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-xs space-y-2">
                <div className="flex items-center justify-between p-1.5 rounded bg-rose-500/10 text-rose-300">
                  <span>Critical: PyTorch & Deep Learning</span>
                  <span className="font-bold">Missing</span>
                </div>
                <div className="flex items-center justify-between p-1.5 rounded bg-amber-500/10 text-amber-300">
                  <span>Important: Docker Containers</span>
                  <span className="font-bold">In Progress</span>
                </div>
                <div className="flex items-center justify-between p-1.5 rounded bg-emerald-500/10 text-emerald-300">
                  <span>Verified: Python, SQL, ML</span>
                  <span className="font-bold">Mastered</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Comprehensive Career Intelligence Suite
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Everything you need to evaluate your market fit, optimize your resume, fill skill gaps, and land your ideal job.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-brand-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Resume Intelligence & ATS</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Parse PDF/DOCX resumes, extract technical skills, evaluate keyword density, and rewrite weak bullet points with AI.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-brand-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Skill Gap Matrix</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Compare your current verified skills against top industry job roles. Identify Critical, Important, and Optional gaps.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-brand-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Cosine Role Matching</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Calculates statistical vector match percentages across 20+ top career categories (Data Science, Full Stack, DevOps, AI).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-brand-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Salary Regression Intelligence</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Estimate salary bounds based on experience, location index, and skill stacks with explicit statistical confidence bounds.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-brand-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Personalized Learning & Roadmap</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              6-month interactive career roadmap with persistent progress tracking and curated courses from Coursera, Udemy, and edX.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-brand-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">AI Career Assistant</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Interactive 24/7 AI coach trained on your exact candidate profile, skill gaps, target roles, and roadmap history.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Timeline */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            How CareerIQ Works
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            From raw resume to job offer in 5 simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            { step: 'Step 1', title: 'Upload Resume', desc: 'Drag and drop your PDF/DOCX resume file.' },
            { step: 'Step 2', title: 'AI Parsing', desc: 'Extract skills, education, and experience.' },
            { step: 'Step 3', title: 'Analyze Skill Fit', desc: 'Calculate ATS scores and cosine role fit.' },
            { step: 'Step 4', title: 'Get Recommendations', desc: 'Receive targeted course and job matches.' },
            { step: 'Step 5', title: 'Follow Roadmap', desc: 'Track your 6-month career progress.' },
          ].map((s, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-center relative">
              <span className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">{s.step}</span>
              <h4 className="font-bold text-slate-900 dark:text-white text-base">{s.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
