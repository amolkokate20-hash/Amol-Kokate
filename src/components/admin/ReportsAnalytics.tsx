import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, TrendingUp, Users, ShoppingBag, Tag } from 'lucide-react';

const baseRevenueData = [
  { name: 'Jan', revenue: 4000 },
  { name: 'Feb', revenue: 3000 },
  { name: 'Mar', revenue: 2000 },
  { name: 'Apr', revenue: 2780 },
  { name: 'May', revenue: 1890 },
  { name: 'Jun', revenue: 2390 },
  { name: 'Jul', revenue: 3490 },
];

const baseUserGrowthData = [
  { name: 'Week 1', users: 400 },
  { name: 'Week 2', users: 300 },
  { name: 'Week 3', users: 550 },
  { name: 'Week 4', users: 450 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const topShopsData = [
  { name: 'Tech Haven', value: 400 },
  { name: 'Fresh Bites', value: 300 },
  { name: 'Style Studio', value: 300 },
  { name: 'Gadget World', value: 200 },
];

export function ReportsAnalytics() {
  const [timeRange, setTimeRange] = useState('Last 7 Days');

  const revenueData = useMemo(() => {
    const multiplier = timeRange === 'This Month' ? 1.5 : timeRange === 'Last Month' ? 0.8 : timeRange === 'This Year' ? 3 : 1;
    return baseRevenueData.map(d => ({ ...d, revenue: Math.round(d.revenue * multiplier) }));
  }, [timeRange]);

  const userGrowthData = useMemo(() => {
    const multiplier = timeRange === 'This Month' ? 1.2 : timeRange === 'Last Month' ? 0.9 : timeRange === 'This Year' ? 2.5 : 1;
    return baseUserGrowthData.map(d => ({ ...d, users: Math.round(d.users * multiplier) }));
  }, [timeRange]);

  const totalRevenue = useMemo(() => revenueData.reduce((acc, curr) => acc + curr.revenue, 0), [revenueData]);
  const totalUsers = useMemo(() => userGrowthData.reduce((acc, curr) => acc + curr.users, 0), [userGrowthData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Reports & Analytics</h2>
        <div className="flex gap-3">
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white text-gray-700"
          >
            <option>Last 7 Days</option>
            <option>This Month</option>
            <option>Last Month</option>
            <option>This Year</option>
          </select>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Export Report</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ReportCard title="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} icon={<TrendingUp className="w-6 h-6 text-green-500" />} trend="+15% vs last period" />
        <ReportCard title="New Users" value={totalUsers.toLocaleString()} icon={<Users className="w-6 h-6 text-blue-500" />} trend="+5% vs last period" />
        <ReportCard title="Active Shops" value="128" icon={<ShoppingBag className="w-6 h-6 text-purple-500" />} trend="+2% vs last period" />
        <ReportCard title="Coupons Redeemed" value="8,901" icon={<Tag className="w-6 h-6 text-orange-500" />} trend="+20% vs last period" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Revenue Report</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} cursor={{ fill: '#F3F4F6' }} />
                <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">User Growth</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} cursor={{ fill: '#F3F4F6' }} />
                <Bar dataKey="users" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Top Performing Shops</h3>
          <div className="h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topShopsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {topShopsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Most Used Coupons</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">1</div>
                <div>
                  <p className="font-semibold text-gray-900">WELCOME10</p>
                  <p className="text-sm text-gray-500">1,205 uses</p>
                </div>
              </div>
              <span className="font-bold text-green-600">$12,050 Saved</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">2</div>
                <div>
                  <p className="font-semibold text-gray-900">FLASH20</p>
                  <p className="text-sm text-gray-500">500 uses</p>
                </div>
              </div>
              <span className="font-bold text-green-600">$5,000 Saved</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">3</div>
                <div>
                  <p className="font-semibold text-gray-900">SUMMER50</p>
                  <p className="text-sm text-gray-500">450 uses</p>
                </div>
              </div>
              <span className="font-bold text-green-600">$22,500 Saved</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        <p className="text-xs text-gray-400 mt-2">{trend}</p>
      </div>
      <div className="p-3 bg-gray-50 rounded-lg">
        {icon}
      </div>
    </div>
  );
}
