import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  Store, 
  CreditCard, 
  BarChart3, 
  ShieldAlert, 
  ShieldCheck, 
  Gift, 
  Tag, 
  Bell, 
  Settings,
  X
} from 'lucide-react';

import { DashboardOverview } from './admin/DashboardOverview';
import { UserManagement } from './admin/UserManagement';
import { BusinessManagement } from './admin/BusinessManagement';
import { Transactions } from './admin/Transactions';
import { ReportsAnalytics } from './admin/ReportsAnalytics';
import { AdminRoles } from './admin/AdminRoles';
import { FraudDetection } from './admin/FraudDetection';
import { RewardsSystem } from './admin/RewardsSystem';
import { OffersManagement } from './admin/OffersManagement';
import { Notifications } from './admin/Notifications';
import { SettingsPanel } from './admin/SettingsPanel';

interface AdminPanelProps {
  userRole: string;
}

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, component: DashboardOverview },
  { id: 'users', label: 'Users', icon: Users, component: UserManagement },
  { id: 'businesses', label: 'Businesses', icon: Store, component: BusinessManagement },
  { id: 'transactions', label: 'Transactions', icon: CreditCard, component: Transactions },
  { id: 'reports', label: 'Reports', icon: BarChart3, component: ReportsAnalytics },
  { id: 'roles', label: 'Roles', icon: ShieldCheck, component: AdminRoles },
  { id: 'fraud', label: 'Fraud', icon: ShieldAlert, component: FraudDetection },
  { id: 'rewards', label: 'Rewards', icon: Gift, component: RewardsSystem },
  { id: 'offers', label: 'Offers', icon: Tag, component: OffersManagement },
  { id: 'notifications', label: 'Notifications', icon: Bell, component: Notifications },
  { id: 'settings', label: 'Settings', icon: Settings, component: SettingsPanel },
];

export default function AdminPanel({ userRole }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState('dashboard');

  const filteredTabs = TABS.filter(tab => {
    if (userRole === 'sub-admin') {
      return ['dashboard', 'users', 'businesses', 'transactions', 'reports', 'fraud', 'rewards', 'offers', 'notifications'].includes(tab.id);
    }
    return true;
  });

  const ActiveComponent = TABS.find(tab => tab.id === activeTab)?.component || DashboardOverview;

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
      <div className="flex flex-col md:flex-row h-[80vh]">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-gray-50 border-r border-gray-100 overflow-y-auto">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-red-600" />
              Admin Panel
            </h2>
            <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold">
              Role: {userRole}
            </p>
          </div>
          <nav className="p-2 space-y-1">
            {filteredTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-red-600 text-white shadow-lg shadow-red-200'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-white p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ActiveComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
