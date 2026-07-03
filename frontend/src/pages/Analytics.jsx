import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { ClipboardList, FolderClock, ShieldOff, Timer } from "lucide-react";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";
import api from "../api/axios";
import { CHART_COLORS } from "../utils/constants";

export default function Analytics() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/dashboard/stats").then(({ data }) => setStats(data));
  }, []);

  if (!stats) {
    return (
      <AppLayout>
        <p className="text-gray-500">Loading analytics...</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <h2 className="text-2xl font-bold text-brand-navy mb-1">Reporting & analytics</h2>
      <p className="text-gray-500 mb-6">A bird's-eye view of grievance volume and resolution.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total grievances" value={stats.totals.total} icon={ClipboardList} accent="navy" />
        <StatCard label="Currently open" value={stats.totals.open} icon={FolderClock} accent="orange" />
        <StatCard label="Submitted anonymously" value={stats.totals.anonymous} icon={ShieldOff} accent="red" />
        <StatCard
          label="Avg. resolution time"
          value={stats.avgResolutionDays ? `${stats.avgResolutionDays}d` : "—"}
          icon={Timer}
          accent="green"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-semibold text-brand-navy mb-4">Status breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stats.statusBreakdown}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={95}
                label={({ status, count }) => `${status} (${count})`}
              >
                {stats.statusBreakdown.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-semibold text-brand-navy mb-4">Grievances by category</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.categoryBreakdown} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="category" width={140} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1B2255" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-semibold text-brand-navy mb-4">Priority distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.priorityBreakdown}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="priority" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#FF5A36" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-semibold text-brand-navy mb-4">Monthly submission trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={stats.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="count"
                name="Grievances filed"
                stroke="#1B2255"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  );
}
