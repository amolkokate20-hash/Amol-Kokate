import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Edit, 
  Plus, 
  List, 
  BarChart3, 
  Crown,
  LayoutDashboard,
  X
} from 'lucide-react';

interface BusinessOwnerPanelProps {
  business: any;
  onClose: () => void;
}

const TABS = [
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'edit', label: 'Edit Details', icon: Edit },
  { id: 'add-status', label: 'Add Status/Reel', icon: Plus },
  { id: 'status-list', label: 'My Status List', icon: List },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'upgrade', label: 'Upgrade Plan', icon: Crown },
];

export default function BusinessOwnerPanel({ business, onClose }: BusinessOwnerPanelProps) {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="fixed inset-0 z-[150] bg-black/50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl h-[80vh] overflow-hidden border border-gray-100 flex flex-col"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">{business?.name || 'My Business'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 border-r border-gray-100 overflow-y-auto p-2 space-y-1">
            {TABS.map((tab) => (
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
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">{TABS.find(t => t.id === activeTab)?.label}</h3>
            <div className="text-gray-500">
              {activeTab === 'profile' && <p>Profile details for {business?.name}</p>}
              {activeTab === 'edit' && <p>Edit business details form</p>}
              {activeTab === 'add-status' && <p>Add status/reel form</p>}
              {activeTab === 'status-list' && <p>List of statuses/reels</p>}
              {activeTab === 'analytics' && <p>Analytics dashboard</p>}
              {activeTab === 'upgrade' && <p>Upgrade plan options</p>}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
