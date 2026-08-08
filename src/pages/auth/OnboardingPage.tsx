import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, GraduationCap, Briefcase, Code, Target, MapPin, Flag, ArrowRight, ArrowLeft, CheckCircle2, Plus, X } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState(1);

  // Step 1: Education
  const [degree, setDegree] = useState('Bachelor of Science');
  const [university, setUniversity] = useState('UC Berkeley');
  const [gradYear, setGradYear] = useState(2025);
  const [fieldOfStudy, setFieldOfStudy] = useState('Computer Science & Data Science');

  // Step 2: Experience Level
  const [expLevel, setExpLevel] = useState('0-1 years');

  // Step 3: Skills
  const [skills, setSkills] = useState<string[]>(['Python', 'SQL', 'Machine Learning', 'Statistics', 'Power BI']);
  const [newSkill, setNewSkill] = useState('');

  // Step 4: Target Role
  const [targetRole, setTargetRole] = useState('Data Scientist');

  // Step 5: Location & Remote
  const [country, setCountry] = useState('United States');
  const [city, setCity] = useState('San Francisco');
  const [remotePref, setRemotePref] = useState('Hybrid');

  // Step 6: Career Goal
  const [careerGoal, setCareerGoal] = useState('First job');

  const [loading, setLoading] = useState(false);

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (sk: string) => {
    setSkills(skills.filter(s => s !== sk));
  };

  const handleFinishOnboarding = async () => {
    setLoading(true);
    try {
      // 1. Update Profile
      await apiFetch('/profile', {
        method: 'PUT',
        body: JSON.stringify({
          degree,
          university,
          graduation_year: Number(gradYear),
          field_of_study: fieldOfStudy,
          experience_level: expLevel,
          target_role: targetRole,
          country,
          city,
          remote_preference: remotePref,
          career_goal: careerGoal
        }),
      });

      // 2. Save Skills
      for (const sk of skills) {
        await apiFetch('/profile/skills', {
          method: 'POST',
          body: JSON.stringify({ skill_name: sk, proficiency: 'Intermediate' }),
        });
      }

      await refreshUser();
      navigate('/app/dashboard');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 space-y-8">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white">CareerIQ Onboarding</span>
          </div>
          <span className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
            Step {step} of 6
          </span>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-brand-600 h-full transition-all duration-300"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>

        {/* Step 1: Education */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-brand-500" /> Educational Background
              </h3>
              <p className="text-xs text-slate-500">Tell us about your highest degree and field of study</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Degree</label>
                <select
                  value={degree}
                  onChange={e => setDegree(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option>Bachelor of Science</option>
                  <option>Bachelor of Arts</option>
                  <option>Master of Science</option>
                  <option>MBA</option>
                  <option>PhD</option>
                  <option>High School / Diploma</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Field of Study</label>
                <input
                  type="text"
                  value={fieldOfStudy}
                  onChange={e => setFieldOfStudy(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">University / Institute</label>
                <input
                  type="text"
                  value={university}
                  onChange={e => setUniversity(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Graduation Year</label>
                <input
                  type="number"
                  value={gradYear}
                  onChange={e => setGradYear(Number(e.target.value))}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Experience Level */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brand-500" /> Work Experience Level
              </h3>
              <p className="text-xs text-slate-500">Select your current total professional experience</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {['Fresher / Student', 'Internship', '0-1 years', '1-3 years', '3-5 years', '5+ years'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setExpLevel(level)}
                  className={`p-4 rounded-2xl border text-center transition-all ${
                    expLevel === level
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-bold shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold">{level}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Skills */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Code className="w-5 h-5 text-brand-500" /> Verify Your Skills
              </h3>
              <p className="text-xs text-slate-500">Add technical and domain skills to evaluate your readiness</p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                placeholder="Type skill e.g. PyTorch, Docker, React..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {skills.map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1.5 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-bold flex items-center gap-1.5 border border-brand-200 dark:border-brand-800"
                >
                  {sk}
                  <button onClick={() => handleRemoveSkill(sk)} className="hover:text-rose-500">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Target Role */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-brand-500" /> What role are you targeting?
              </h3>
              <p className="text-xs text-slate-500">Our recommendation system will benchmark your profile against this role</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                'Data Scientist', 'ML Engineer', 'Data Analyst',
                'Full Stack Engineer', 'Data Engineer', 'DevOps Engineer',
                'Product Analyst', 'Frontend Developer', 'Backend Developer'
              ].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setTargetRole(role)}
                  className={`p-4 rounded-2xl border text-center transition-all ${
                    targetRole === role
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-bold shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold">{role}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Preferred Location */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-500" /> Location & Preferences
              </h3>
              <p className="text-xs text-slate-500">Set your preferred job search location and work mode</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Work Preference</label>
              <div className="grid grid-cols-3 gap-3">
                {['Remote', 'Hybrid', 'On-Site'].map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setRemotePref(pref)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold ${
                      remotePref === pref ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-600' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Primary Career Goal */}
        {step === 6 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Flag className="w-5 h-5 text-brand-500" /> Primary Career Goal
              </h3>
              <p className="text-xs text-slate-500">What is your main objective over the next 6-12 months?</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['First job', 'Career switch', 'Salary growth', 'Skill development', 'Higher studies'].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setCareerGoal(goal)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    careerGoal === goal
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-bold shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold">{goal}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Navigation Buttons */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-sm font-semibold flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : <div />}

          {step < 6 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold shadow-md shadow-brand-600/20 flex items-center gap-2"
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleFinishOnboarding}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-brand-600/25 flex items-center gap-2"
            >
              {loading ? 'Generating Intelligence Profile...' : 'Complete & Launch Dashboard'}
              <CheckCircle2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
