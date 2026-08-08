import React, { useEffect, useState } from 'react';
import { DollarSign, AlertCircle, TrendingUp, MapPin, Award, HelpCircle } from 'lucide-react';
import { apiFetch } from '../services/api';

export const SalaryIntelligence: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expYears, setExpYears] = useState<number>(2.0);
  const [location, setLocation] = useState('San Francisco, CA');

  const fetchSalary = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/salary/insights?experience_years=${expYears}&location=${encodeURIComponent(location)}`);
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalary();
  }, [expYears, location]);

  const pred = data?.prediction;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <DollarSign className="w-7 h-7 text-emerald-500" /> Salary Regression Intelligence
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Machine Learning regression estimations based on experience level, location indices, and skill stack weights.
        </p>
      </div>

      {/* Mandatory Disclaimer Label per Requirement #3 */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
        <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
        <div>
          <span className="font-extrabold uppercase tracking-wide">STATISTICAL ESTIMATE DISCLAIMER</span>
          <p className="mt-0.5 text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
            {data?.disclaimer || "All salary numbers shown are statistical estimates based on aggregated market dataset regression. Actual offers depend on company tier and individual negotiation."}
          </p>
        </div>
      </div>

      {/* Controls: Experience Slider & Location Selector */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-700 dark:text-slate-300">Years of Experience</span>
            <span className="font-bold text-brand-600">{expYears} Years</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={expYears}
            onChange={e => setExpYears(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Location Tier</label>
          <select
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            <option value="San Francisco, CA">San Francisco, CA (Tier 1)</option>
            <option value="New York, NY">New York, NY (Tier 1)</option>
            <option value="Austin, TX">Austin, TX (Tier 2)</option>
            <option value="Seattle, WA">Seattle, WA (Tier 1)</option>
            <option value="Remote (US)">Remote US (Tier 2)</option>
          </select>
        </div>
      </div>

      {/* Prediction Range Gauges */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-500">Calculating Salary Regression Model...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated Minimum</span>
            <div className="text-3xl font-extrabold text-slate-700 dark:text-slate-300">${pred?.salary_min?.toLocaleString()} / yr</div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-900/60 shadow-lg space-y-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-500 text-white font-extrabold text-[10px] uppercase rounded-bl-xl">
              Predicted Median
            </div>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Estimated Median</span>
            <div className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">${pred?.salary_median?.toLocaleString()} / yr</div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated Maximum</span>
            <div className="text-3xl font-extrabold text-slate-700 dark:text-slate-300">${pred?.salary_max?.toLocaleString()} / yr</div>
          </div>
        </div>
      )}
    </div>
  );
};
