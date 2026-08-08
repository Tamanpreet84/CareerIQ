import React, { useEffect, useState } from 'react';
import { Settings, User, FileText, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const ProfileSettings: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [degree, setDegree] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [expLevel, setExpLevel] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiFetch('/profile');
        setDegree(data.degree || '');
        setTargetRole(data.target_role || 'Data Scientist');
        setExpLevel(data.experience_level || '0-1 years');
        setCountry(data.country || 'United States');
        setCity(data.city || 'San Francisco');
      } catch (e) {
        console.error(e);
      }
    };
    fetchProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      await apiFetch('/profile', {
        method: 'PUT',
        body: JSON.stringify({
          degree,
          target_role: targetRole,
          experience_level: expLevel,
          country,
          city
        }),
      });
      setMsg('Profile details updated successfully!');
      await refreshUser();
    } catch (e: any) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const blob = await apiFetch('/report/download-pdf');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CareerIQ_Report_${user?.full_name?.replace(' ', '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-7 h-7 text-brand-500" /> Account & Profile Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your candidate details, download your Career Intelligence PDF report, and configure privacy options.
        </p>
      </div>

      {/* Profile Download Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-brand-900 to-indigo-900 text-white shadow-lg space-y-4 flex flex-col sm:flex-row items-center justify-between">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-bold">Download Official Career Report PDF</h3>
          <p className="text-xs text-slate-300">
            Export a comprehensive report featuring your readiness score, ATS analysis, verified skills, and roadmap.
          </p>
        </div>

        <button
          onClick={handleDownloadPDF}
          className="px-6 py-3 rounded-2xl bg-white text-brand-900 hover:bg-slate-100 font-extrabold text-xs shadow-md transition-all flex items-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4" /> Download PDF Report
        </button>
      </div>

      {/* Edit Profile Details Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Edit Candidate Profile</h3>

        {msg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Career Role</label>
              <input
                type="text"
                value={targetRole}
                onChange={e => setTargetRole(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Degree</label>
              <input
                type="text"
                value={degree}
                onChange={e => setDegree(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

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

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all"
          >
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};
