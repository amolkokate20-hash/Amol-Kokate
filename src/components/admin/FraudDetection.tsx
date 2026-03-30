import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, Ban, Eye, Smartphone, Users, CheckCircle } from 'lucide-react';

const initialActivity = [
  { id: 'SA-001', user: 'John Doe', reason: 'Multiple device logins (5 devices in 1hr)', severity: 'High', date: '2026-03-25 10:30 AM', status: 'Pending Review' },
  { id: 'SA-002', user: 'Jane Smith', reason: 'Fake referrals (10 accounts from same IP)', severity: 'Critical', date: '2026-03-25 09:15 AM', status: 'Auto-Flagged' },
  { id: 'SA-003', user: 'Mike Johnson', reason: 'Unusual points earning rate', severity: 'Medium', date: '2026-03-24 04:45 PM', status: 'Pending Review' },
];

export function FraudDetection() {
  const [activities, setActivities] = useState(initialActivity);

  const handleBlockAll = () => {
    setActivities(activities.map(a => 
      a.status === 'Pending Review' || a.status === 'Auto-Flagged' 
        ? { ...a, status: 'Blocked' } 
        : a
    ));
  };

  const handleBlockUser = (id: string) => {
    setActivities(activities.map(a => a.id === id ? { ...a, status: 'Blocked' } : a));
  };

  const handleResolve = (id: string) => {
    setActivities(activities.map(a => a.id === id ? { ...a, status: 'Resolved' } : a));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-red-500" />
            Fraud Detection System
          </h2>
          <p className="text-sm text-gray-500 mt-1">Monitor and manage suspicious activities to protect the platform.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleBlockAll}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap text-sm font-medium"
          >
            <Ban className="w-4 h-4" />
            Block All Flagged
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex items-start gap-4">
          <div className="p-3 bg-red-100 rounded-lg text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-red-800 mb-1">Critical Alerts</p>
            <h3 className="text-2xl font-bold text-red-900">
              {activities.filter(a => a.severity === 'Critical' && a.status !== 'Resolved').length}
            </h3>
            <p className="text-xs text-red-700 mt-1">Requires immediate action</p>
          </div>
        </div>
        <div className="bg-orange-50 p-6 rounded-xl border border-orange-100 flex items-start gap-4">
          <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-orange-800 mb-1">Multi-Device Logins</p>
            <h3 className="text-2xl font-bold text-orange-900">
              {activities.filter(a => a.reason.includes('device')).length}
            </h3>
            <p className="text-xs text-orange-700 mt-1">In the last 24 hours</p>
          </div>
        </div>
        <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-100 flex items-start gap-4">
          <div className="p-3 bg-yellow-100 rounded-lg text-yellow-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-yellow-800 mb-1">Suspicious Referrals</p>
            <h3 className="text-2xl font-bold text-yellow-900">
              {activities.filter(a => a.reason.includes('referral')).length}
            </h3>
            <p className="text-xs text-yellow-700 mt-1">Flagged by system</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Recent Suspicious Activity Logs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                <th className="p-4 font-semibold">Log ID</th>
                <th className="p-4 font-semibold">User</th>
                <th className="p-4 font-semibold">Reason</th>
                <th className="p-4 font-semibold">Severity</th>
                <th className="p-4 font-semibold">Date & Time</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {activities.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-mono text-sm text-gray-600">{log.id}</td>
                  <td className="p-4 font-medium text-gray-900">{log.user}</td>
                  <td className="p-4 text-gray-700">{log.reason}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      log.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                      log.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {log.severity}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500">{log.date}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      log.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                      log.status === 'Blocked' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      {log.status !== 'Resolved' && log.status !== 'Blocked' && (
                        <>
                          <button 
                            onClick={() => handleResolve(log.id)}
                            className="p-2 text-gray-400 hover:text-green-600 transition-colors" 
                            title="Mark as Resolved"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleBlockUser(log.id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                            title="Block User Instantly"
                          >
                            <Ban className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="View Details">
                        <Eye className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
