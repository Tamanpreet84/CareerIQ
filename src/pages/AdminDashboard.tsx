import React, { useEffect, useState } from 'react';
import { Shield, Users, FileText, Briefcase, Code, GraduationCap, Plus } from 'lucide-react';
import { apiFetch } from '../services/api';

export const AdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Add Job Form State
  const [showJobModal, setShowJobModal] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobLoc, setJobLoc] = useState('Remote, US');
  const [jobDesc, setJobDesc] = useState('');
  const [jobSkills, setJobSkills] = useState('Python, SQL, Machine Learning');

  const fetchAdminData = async () => {
    try {
      const [m, u] = await Promise.all([
        apiFetch('/admin/metrics'),
        apiFetch('/admin/users')
      ]);
      setMetrics(m);
      setUsers(u || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: jobTitle,
          company: jobCompany,
          location: jobLoc,
          is_remote: true,
          job_type: 'Full-Time',
          experience_level: '1-3 years',
          salary_min: 90000,
          salary_max: 150000,
          description: jobDesc,
          required_skills: jobSkills.split(',').map(s => s.trim())
        })
      });
      setShowJobModal(false);
      await fetchAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-500">Loading System Administration Analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-7 h-7 text-indigo-500" /> Platform Admin Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            System overview, user management, and taxonomy management.
          </p>
        </div>

        <button
          onClick={() => setShowJobModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> Post New Job
        </button>
      </div>

      {/* Admin System Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Registered Users</span>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{metrics?.total_users}</div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resume Analyses Run</span>
          <div className="text-3xl font-extrabold text-brand-600 dark:text-brand-400">{metrics?.total_resume_analyses}</div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jobs Index Count</span>
          <div className="text-3xl font-extrabold text-emerald-500">{metrics?.total_jobs_posted}</div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Queries Processed</span>
          <div className="text-3xl font-extrabold text-indigo-500">{metrics?.ai_requests_processed}</div>
        </div>
      </div>

      {/* Users Table */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Registered Users</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-600 dark:text-slate-300">
            <thead className="text-[10px] uppercase font-bold text-slate-400 bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="p-3">User ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Target Career Path</th>
                <th className="p-3">Readiness</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map(u => (
                <tr key={u.id}>
                  <td className="p-3 font-mono">#{u.id}</td>
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{u.full_name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3"><span className="uppercase text-[10px] font-extrabold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{u.role}</span></td>
                  <td className="p-3">{u.target_role}</td>
                  <td className="p-3 font-bold text-emerald-500">{u.readiness_score}%</td>
                  <td className="p-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${u.is_verified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {u.is_verified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
