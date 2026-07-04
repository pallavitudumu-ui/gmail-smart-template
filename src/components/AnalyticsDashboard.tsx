import { useEffect, useState } from 'react';
import { BarChart2, TrendingUp, Clock, FileText } from 'lucide-react';
import type { Template } from '../lib/types';
import { getUsageStats } from '../lib/api';
import { formatNumber } from '../lib/utils';

interface AnalyticsDashboardProps {
  templates: Template[];
}

interface UsageStats {
  totalUsage: number;
  recentUsage: { date: string; count: number }[];
  topTemplates: { template_id: string; count: number }[];
}

export function AnalyticsDashboard({ templates }: AnalyticsDashboardProps) {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const usageStats = await getUsageStats();
        setStats(usageStats);
      } catch (err) {
        console.error('Failed to fetch usage stats:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const totalTemplates = templates.length;
  const favoriteCount = templates.filter(t => t.is_favorite).length;
  const totalUsageCount = templates.reduce((acc, t) => acc + t.usage_count, 0);

  const maxUsage = Math.max(...(stats?.recentUsage.map(u => u.count) || [1]), 1);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-neutral-900 mb-1 flex items-center gap-2">
          <BarChart2 className="w-5 h-5" />
          Analytics Dashboard
        </h2>
        <p className="text-sm text-neutral-500">Track your template usage and productivity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-neutral-500">Total Templates</p>
              <p className="text-2xl font-bold text-neutral-900">{totalTemplates}</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-neutral-500">Times Used (30d)</p>
              <p className="text-2xl font-bold text-neutral-900">{stats?.totalUsage || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-neutral-500">All-Time Usage</p>
              <p className="text-2xl font-bold text-neutral-900">{formatNumber(totalUsageCount)}</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-rose-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <p className="text-sm text-neutral-500">Favorites</p>
              <p className="text-2xl font-bold text-neutral-900">{favoriteCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Usage Activity (Last 30 Days)</h3>
          {loading ? (
            <div className="h-48 flex items-center justify-center text-neutral-400">
              Loading...
            </div>
          ) : stats && stats.recentUsage.length > 0 ? (
            <div className="h-48 flex items-end gap-1">
              {stats.recentUsage.slice(-14).map((usage, idx) => {
                const height = Math.max((usage.count / maxUsage) * 100, 5);
                const date = new Date(usage.date);
                const day = date.toLocaleDateString('en-US', { weekday: 'short' });

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="w-full bg-neutral-900 rounded-t transition-all hover:bg-neutral-700"
                      style={{ height: `${height}%` }}
                      title={`${usage.count} uses`}
                    />
                    <span className="text-xs text-neutral-400">{day}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-neutral-400">
              No usage data yet. Start using your templates!
            </div>
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Top Templates</h3>
          {loading ? (
            <div className="h-48 flex items-center justify-center text-neutral-400">
              Loading...
            </div>
          ) : stats && stats.topTemplates.length > 0 ? (
            <div className="space-y-3">
              {stats.topTemplates.map((item, idx) => {
                const template = templates.find(t => t.id === item.template_id);
                if (!template) return null;

                return (
                  <div key={item.template_id} className="flex items-center gap-4">
                    <span className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center text-sm font-medium text-neutral-600">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 truncate">{template.title}</p>
                      <p className="text-xs text-neutral-500">{item.count} uses</p>
                    </div>
                    <div className="w-24 h-2 bg-neutral-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-neutral-900 rounded-full"
                        style={{ width: `${(item.count / stats.topTemplates[0].count) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-neutral-400">
              No template usage data yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
