import React from 'react';
import { Users, Activity, DollarSign, CreditCard, UserPlus, AlertCircle, Store, Tag } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const userGrowthData = [
  { name: 'Mon', users: 400 },
  { name: 'Tue', users: 300 },
  { name: 'Wed', users: 550 },
  { name: 'Thu', users: 450 },
  { name: 'Fri', users: 700 },
  { name: 'Sat', users: 600 },
  { name: 'Sun', users: 800 },
];

const earningsData = [
  { name: 'Mon', earnings: 2400 },
  { name: 'Tue', earnings: 1398 },
  { name: 'Wed', earnings: 9800 },
  { name: 'Thu', earnings: 3908 },
  { name: 'Fri', earnings: 4800 },
  { name: 'Sat', earnings: 3800 },
  { name: 'Sun', earnings: 4300 },
];

interface DashboardProps {
  users?: any[];
  businesses?: any[];
  categories?: any[];
}

export function DashboardOverview({ users = [], businesses = [], categories = [] }: DashboardProps) {
  const pendingBusinesses = businesses.filter(b => b.status === 'Pending').length;
  const totalSubcategories = categories.reduce((acc, cat) => acc + (cat.subcategories?.length || 0), 0);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Users" value={users.length.toString()} icon={<Users className="w-5 h-5 text-blue-500" />} trend="Registered users" />
        <StatCard title="Total Businesses" value={businesses.length.toString()} icon={<Store className="w-5 h-5 text-green-500" />} trend="Registered shops" />
        <StatCard title="Categories" value={categories.length.toString()} icon={<Tag className="w-5 h-5 text-yellow-500" />} trend={`${totalSubcategories} sub-categories`} />
        <StatCard title="Total Earnings" value="$45,678" icon={<DollarSign className="w-5 h-5 text-purple-500" />} trend="+8% this month" />
        <StatCard title="Total Transactions" value="8,901" icon={<CreditCard className="w-5 h-5 text-indigo-500" />} trend="+15% this week" />
        <StatCard title="Pending Requests" value={pendingBusinesses.toString()} icon={<AlertCircle className="w-5 h-5 text-red-500" />} trend="Pending business approvals" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold mb-3 text-gray-700">Daily User Growth</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', fontSize: 12 }} />
                <Line type="monotone" dataKey="users" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3, fill: '#3B82F6', strokeWidth: 1.5, stroke: '#fff' }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold mb-3 text-gray-700">Earnings Overview</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={earningsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', fontSize: 12 }} cursor={{ fill: '#F3F4F6' }} />
                <Bar dataKey="earnings" fill="#10B981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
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
