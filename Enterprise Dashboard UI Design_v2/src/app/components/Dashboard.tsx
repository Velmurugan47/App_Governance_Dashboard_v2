import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TrendingUp, TrendingDown } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const COLORS = {
  primary: '#CC0000',
  secondary: '#012169',
  success: '#28A745',
  warning: '#FFC107',
  danger: '#DC3545',
  info: '#0071CE',
};

const STATUS_COLORS = ['#CC0000', '#FFC107', '#0071CE', '#28A745', '#6C757D'];

export const Dashboard: React.FC = () => {
  const { tickets, dateRange, setDateRange, user } = useApp();
  const navigate = useNavigate();

  // Calculate metrics
  const metrics = useMemo(() => {
    const now = new Date();
    const cutoffDate = new Date(now.getTime() - dateRange * 24 * 60 * 60 * 1000);
    const previousCutoffDate = new Date(cutoffDate.getTime() - dateRange * 24 * 60 * 60 * 1000);

    const currentTickets = tickets.filter(t => new Date(t.createdDate) >= cutoffDate);
    const previousTickets = tickets.filter(
      t => new Date(t.createdDate) >= previousCutoffDate && new Date(t.createdDate) < cutoffDate
    );

    const total = currentTickets.length;
    const open = currentTickets.filter(t => t.status === 'Open').length;
    const closed = currentTickets.filter(t => t.status === 'Closed').length;
    const inProgress = currentTickets.filter(t => t.status === 'In Progress').length;
    const pending = currentTickets.filter(t => t.status === 'Pending').length;
    const waiting = currentTickets.filter(t => t.status === 'Waiting for Evidence').length;

    const previousTotal = previousTickets.length;
    const totalChange = previousTotal > 0 ? ((total - previousTotal) / previousTotal) * 100 : 0;

    return {
      total,
      open,
      closed,
      inProgress,
      pending,
      waiting,
      totalChange,
      pastDue: currentTickets.filter(t => t.pastDue).length,
      aiDetected: currentTickets.filter(t => t.aiCategory).length,
    };
  }, [tickets, dateRange]);

  // Trend data for charts
  const trendData = useMemo(() => {
    const data: Record<string, { date: string; open: number; closed: number; total: number }> = {};
    const now = new Date();
    const cutoffDate = new Date(now.getTime() - dateRange * 24 * 60 * 60 * 1000);

    for (let i = dateRange - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      data[dateStr] = { date: dateStr, open: 0, closed: 0, total: 0 };
    }

    tickets.forEach(ticket => {
      const ticketDate = new Date(ticket.createdDate);
      if (ticketDate >= cutoffDate) {
        const dateStr = ticketDate.toISOString().split('T')[0];
        if (data[dateStr]) {
          data[dateStr].total++;
          if (ticket.status === 'Open' || ticket.status === 'In Progress') {
            data[dateStr].open++;
          } else if (ticket.status === 'Closed') {
            data[dateStr].closed++;
          }
        }
      }
    });

    return Object.values(data).map(d => ({
      ...d,
      date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));
  }, [tickets, dateRange]);

  // Distribution by status
  const statusData = [
    { name: 'Open', value: metrics.open, color: STATUS_COLORS[0] },
    { name: 'In Progress', value: metrics.inProgress, color: STATUS_COLORS[1] },
    { name: 'Pending', value: metrics.pending, color: STATUS_COLORS[2] },
    { name: 'Closed', value: metrics.closed, color: STATUS_COLORS[3] },
    { name: 'Waiting', value: metrics.waiting, color: STATUS_COLORS[4] },
  ];

  // Distribution by application
  const appData = useMemo(() => {
    const apps: Record<string, number> = {};
    tickets.forEach(t => {
      apps[t.application] = (apps[t.application] || 0) + 1;
    });
    return Object.entries(apps)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [tickets]);

  // Distribution by priority
  const priorityData = useMemo(() => {
    const priorities: Record<string, number> = {};
    tickets.forEach(t => {
      priorities[t.priority] = (priorities[t.priority] || 0) + 1;
    });
    return Object.entries(priorities).map(([name, value]) => ({ name, value }));
  }, [tickets]);

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#012169] to-[#000D3D] text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-[#CC0000] rounded-lg flex items-center justify-center">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold">App Governance AI Incident Intelligence Platform</h1>
                <p className="text-sm text-white/80">Enterprise Ticket Management System</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-white/70">{user?.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1920px] mx-auto px-6 py-6">
        {/* Date Range Filter */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#212529]">Executive Dashboard</h2>
          <div className="flex items-center space-x-2 bg-white rounded-lg shadow-sm px-2 py-1">
            <span className="text-sm text-[#6C757D] px-2">Time Range:</span>
            {[7, 30, 90].map(days => (
              <button
                key={days}
                onClick={() => setDateRange(days)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${dateRange === days
                    ? 'bg-[#CC0000] text-white shadow-sm'
                    : 'text-[#6C757D] hover:bg-[#F8F9FA]'
                  }`}
              >
                {days} Days
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          <KPICard
            title="Total Tickets"
            value={metrics.total}
            change={metrics.totalChange}
            icon="📊"
            color="from-[#012169] to-[#0071CE]"
          />
          <KPICard
            title="Open"
            value={metrics.open}
            subtitle={`${((metrics.open / metrics.total) * 100).toFixed(1)}%`}
            icon="🔴"
            color="from-[#CC0000] to-[#9A0000]"
          />
          <KPICard
            title="In Progress"
            value={metrics.inProgress}
            subtitle={`${((metrics.inProgress / metrics.total) * 100).toFixed(1)}%`}
            icon="⚙️"
            color="from-[#FFC107] to-[#FF9800]"
          />
          <KPICard
            title="Pending"
            value={metrics.pending}
            subtitle={`${((metrics.pending / metrics.total) * 100).toFixed(1)}%`}
            icon="⏸️"
            color="from-[#0071CE] to-[#0056A8]"
          />
          <KPICard
            title="Closed"
            value={metrics.closed}
            subtitle={`${((metrics.closed / metrics.total) * 100).toFixed(1)}%`}
            icon="✅"
            color="from-[#28A745] to-[#1E7E34]"
          />
          <KPICard
            title="Waiting for Evidence"
            value={metrics.waiting}
            subtitle={`${((metrics.waiting / metrics.total) * 100).toFixed(1)}%`}
            icon="⏳"
            color="from-[#6C757D] to-[#495057]"
          />
        </div>

        {/* Trend Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-bold text-[#212529] mb-4">Ticket Trends & Timeline Analysis</h3>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorOpen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.danger} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.danger} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorClosed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.success} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
              <XAxis dataKey="date" stroke="#6C757D" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6C757D" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #DEE2E6',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="open"
                stroke={COLORS.danger}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorOpen)"
                name="Open Tickets"
              />
              <Area
                type="monotone"
                dataKey="closed"
                stroke={COLORS.success}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorClosed)"
                name="Closed Tickets"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Distribution Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Status Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-[#212529] mb-4">Tickets by Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Application Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-[#212529] mb-4">Tickets by Application</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={appData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis type="number" stroke="#6C757D" style={{ fontSize: '10px' }} />
                <YAxis type="category" dataKey="name" stroke="#6C757D" style={{ fontSize: '10px' }} width={100} />
                <Tooltip />
                <Bar dataKey="value" fill={COLORS.primary} radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Priority Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-[#212529] mb-4">Tickets by Priority</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="name" stroke="#6C757D" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6C757D" style={{ fontSize: '12px' }} />
                <Tooltip />
                <Bar dataKey="value" fill={COLORS.secondary} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Critical Alerts & AI Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Critical Alerts */}
          <div className="bg-gradient-to-br from-[#CC0000] to-[#9A0000] rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse mr-2"></span>
              Critical Alerts & Risk
            </h3>
            <div className="space-y-3">
              <AlertItem
                title="Past Due Tickets"
                value={metrics.pastDue}
                subtitle="Require immediate action"
                urgent
              />
              <AlertItem
                title="High Priority Open"
                value={tickets.filter(t => t.priority === 'High' && t.status === 'Open').length}
                subtitle="SLA risk exposure"
                urgent
              />
              <AlertItem
                title="Critical Open"
                value={tickets.filter(t => t.priority === 'Critical' && t.status === 'Open').length}
                subtitle="Executive escalation required"
                urgent
              />
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-gradient-to-br from-[#0071CE] to-[#0056A8] rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
              </svg>
              AI-Powered Insights
            </h3>
            <div className="space-y-3">
              <AIInsightItem
                title="AI-Categorized Tickets"
                value={metrics.aiDetected}
                confidence={92}
                subtitle="Auto-classified with high confidence"
              />
              <AIInsightItem
                title="Predicted Root Cause"
                value={45}
                confidence={87}
                subtitle="Authentication issues trending"
              />
              <AIInsightItem
                title="Escalation Recommended"
                value={12}
                confidence={95}
                subtitle="High-impact tickets flagged"
              />
            </div>
          </div>
        </div>

        {/* Recent Tickets Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-[#212529] mb-4">Recent Tickets</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#DEE2E6]">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#495057]">ID</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#495057]">Title</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#495057]">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#495057]">Priority</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#495057]">Owner</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#495057]">Created</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#495057]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.slice(0, 10).map(ticket => (
                  <tr
                    key={ticket.id}
                    className="border-b border-[#F1F3F5] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
                    onClick={() => navigate(`/ticket/${ticket.id}`)}
                  >
                    <td className="py-3 px-4 text-sm font-medium text-[#012169]">{ticket.id}</td>
                    <td className="py-3 px-4 text-sm text-[#495057]">{ticket.title}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="py-3 px-4">
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                    <td className="py-3 px-4 text-sm text-[#495057]">{ticket.owner}</td>
                    <td className="py-3 px-4 text-sm text-[#6C757D]">
                      {new Date(ticket.createdDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/ticket/${ticket.id}`);
                        }}
                        className="text-[#0071CE] hover:text-[#0056A8] text-sm font-medium"
                      >
                        View →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Components
const KPICard: React.FC<{
  title: string;
  value: number;
  change?: number;
  subtitle?: string;
  icon: string;
  color: string;
}> = ({ title, value, change, subtitle, icon, color }) => (
  <div className={`bg-gradient-to-br ${color} rounded-xl shadow-lg p-6 text-white`}>
    <div className="flex items-start justify-between mb-3">
      <div className="text-3xl">{icon}</div>
      {change !== undefined && (
        <div className={`flex items-center text-sm ${change >= 0 ? 'text-white/90' : 'text-white/90'}`}>
          {change >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
          {Math.abs(change).toFixed(1)}%
        </div>
      )}
    </div>
    <h3 className="text-4xl font-bold mb-1">{value.toLocaleString()}</h3>
    <p className="text-sm text-white/80">{title}</p>
    {subtitle && <p className="text-xs text-white/70 mt-1">{subtitle}</p>}
  </div>
);

const AlertItem: React.FC<{ title: string; value: number; subtitle: string; urgent?: boolean }> = ({
  title,
  value,
  subtitle,
  urgent,
}) => (
  <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
    <div className="flex items-center justify-between mb-1">
      <span className="text-sm font-medium">{title}</span>
      {urgent && <span className="text-xs bg-white/20 px-2 py-1 rounded">⚠️ URGENT</span>}
    </div>
    <div className="text-3xl font-bold mb-1">{value}</div>
    <p className="text-xs text-white/80">{subtitle}</p>
  </div>
);

const AIInsightItem: React.FC<{
  title: string;
  value: number;
  confidence: number;
  subtitle: string;
}> = ({ title, value, confidence, subtitle }) => (
  <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
    <div className="flex items-center justify-between mb-1">
      <span className="text-sm font-medium">{title}</span>
      <span className="text-xs bg-white/20 px-2 py-1 rounded">🤖 {confidence}% Confidence</span>
    </div>
    <div className="text-3xl font-bold mb-1">{value}</div>
    <p className="text-xs text-white/80">{subtitle}</p>
  </div>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    Open: 'bg-red-100 text-red-700',
    Closed: 'bg-green-100 text-green-700',
    'In Progress': 'bg-yellow-100 text-yellow-700',
    Pending: 'bg-blue-100 text-blue-700',
    'Waiting for Evidence': 'bg-gray-100 text-gray-700',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  );
};

const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const colors: Record<string, string> = {
    Critical: 'bg-red-600 text-white',
    High: 'bg-orange-500 text-white',
    Medium: 'bg-yellow-500 text-white',
    Low: 'bg-green-500 text-white',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[priority] || 'bg-gray-500 text-white'}`}>
      {priority}
    </span>
  );
};
