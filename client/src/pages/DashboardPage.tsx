import { useMemo } from 'react';
import { useTaskContext } from '../context/TaskContext';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, Legend,
} from 'recharts';

const PRI_LABELS: Record<string, string> = { high: '高', medium: '中', low: '低' };
const CHART_COLORS = ['#1a73e8', '#34a853', '#fbbc04', '#ea4335', '#ff6d01'];

function StatCard({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div className="stat-card">
      <div className="stat-card-value" style={{ color }}>{value}</div>
      <div className="stat-card-label">{label}</div>
    </div>
  );
}

export function DashboardPage() {
  const { state } = useTaskContext();
  const tasks = state.tasks;

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const todo = tasks.filter(t => t.status !== 'done').length;
    const overdue = tasks.filter(t => {
      if (!t.dueDate || t.status === 'done') return false;
      return new Date(t.dueDate) < new Date(new Date().toDateString());
    }).length;
    const high = tasks.filter(t => t.priority === 'high' && t.status !== 'done').length;
    const rate = total > 0 ? Math.round((done / total) * 100) : 0;

    // Priority distribution
    const byPriority = ['high', 'medium', 'low'].map(p => ({
      name: PRI_LABELS[p],
      value: tasks.filter(t => t.priority === p).length,
    }));

    // Project progress
    const projectMap = new Map<string, { total: number; done: number }>();
    tasks.forEach(t => {
      const p = projectMap.get(t.project) || { total: 0, done: 0 };
      p.total++;
      if (t.status === 'done') p.done++;
      projectMap.set(t.project, p);
    });
    const byProject = Array.from(projectMap.entries()).map(([name, d]) => ({
      name,
      完成: d.done,
      未完成: d.total - d.done,
    }));

    // Daily done (last 7 days)
    const dailyMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dailyMap.set(`${d.getMonth() + 1}/${d.getDate()}`, 0);
    }
    tasks.forEach(t => {
      if (t.status === 'done' && t.completedAt) {
        const d = new Date(t.completedAt);
        const key = `${d.getMonth() + 1}/${d.getDate()}`;
        if (dailyMap.has(key)) dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
      }
    });
    const dailyDone = Array.from(dailyMap.entries()).map(([date, count]) => ({ date, count }));

    return { total, done, todo, overdue, high, rate, byPriority, byProject, dailyDone };
  }, [tasks]);

  return (
    <div className="page">
      <div className="page-header">
        <h2>📊 数据看板</h2>
        <p className="page-desc">任务统计与趋势分析</p>
      </div>

      <div className="stat-cards">
        <StatCard label="总任务" value={stats.total} color="#1a73e8" />
        <StatCard label="完成率" value={`${stats.rate}%`} color="#34a853" />
        <StatCard label="逾期任务" value={stats.overdue} color="#ea4335" />
        <StatCard label="高优先级" value={stats.high} color="#ff6d01" />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>📈 近7天完成趋势</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.dailyDone}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#1a73e8" strokeWidth={2} name="完成数" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>🎯 优先级分布</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={stats.byPriority} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                {stats.byPriority.map((_entry, i) => (
                  <Cell key={i} fill={CHART_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card chart-card--wide">
          <h3>📂 项目进度</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.byProject}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar dataKey="完成" stackId="a" fill="#34a853" />
              <Bar dataKey="未完成" stackId="a" fill="#e0e0e0" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
