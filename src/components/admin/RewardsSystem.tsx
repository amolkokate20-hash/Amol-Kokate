import React, { useState } from 'react';
import { Search, Settings, Gift, AlertOctagon, Plus, Edit, Trash2 } from 'lucide-react';
import { ConfirmationDialog } from './ConfirmationDialog';

const initialRules = [
  { id: 1, action: 'Daily Login', points: 10, status: 'Active' },
  { id: 2, action: 'Refer a Friend', points: 500, status: 'Active' },
  { id: 3, action: 'First Purchase', points: 1000, status: 'Active' },
  { id: 4, action: 'Status View', points: 5, status: 'Inactive' },
];

const initialHistory = [
  { id: 'RWD-001', user: 'John Doe', action: 'Refer a Friend', points: '+500', date: '2026-03-25 10:30 AM' },
  { id: 'RWD-002', user: 'Jane Smith', action: 'Redeemed for $5', points: '-500', date: '2026-03-25 09:15 AM' },
  { id: 'RWD-003', user: 'Mike Johnson', action: 'Daily Login', points: '+10', date: '2026-03-24 08:00 AM' },
];

export function RewardsSystem() {
  const [activeTab, setActiveTab] = useState('history');
  const [rules, setRules] = useState(initialRules);
  const [history, setHistory] = useState(initialHistory);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [newRule, setNewRule] = useState({ action: '', points: 0 });

  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const toggleRuleStatus = (id: number) => {
    setRules(rules.map(r => r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r));
  };

  const deleteRule = (id: number) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (deleteTargetId !== null) {
      setRules(rules.filter(r => r.id !== deleteTargetId));
      setDeleteTargetId(null);
    }
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.action || newRule.points <= 0) return;
    setRules([...rules, { id: Date.now(), action: newRule.action, points: newRule.points, status: 'Active' }]);
    setShowRuleModal(false);
    setNewRule({ action: '', points: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Rewards & Points System</h2>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'history' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            History
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'rules' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Earning Rules
          </button>
        </div>
      </div>

      {activeTab === 'history' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold text-gray-800">Recent Activity</h3>
            <div className="flex gap-2">
              <button 
                onClick={() => setHistory([{ id: `RWD-00${history.length + 1}`, user: 'Manual Entry', action: 'Admin Bonus', points: '+100', date: new Date().toLocaleString() }, ...history])}
                className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
              >
                <Gift className="w-4 h-4" />
                Add Manual Reward
              </button>
              <button 
                onClick={() => alert('Fraud detection scan initiated.')}
                className="flex items-center gap-2 bg-red-50 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
              >
                <AlertOctagon className="w-4 h-4" />
                Detect Fake Activity
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                  <th className="p-4 font-semibold">ID</th>
                  <th className="p-4 font-semibold">User Name</th>
                  <th className="p-4 font-semibold">Action</th>
                  <th className="p-4 font-semibold">Points</th>
                  <th className="p-4 font-semibold">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono text-sm text-gray-600">{item.id}</td>
                    <td className="p-4 font-medium text-gray-900">{item.user}</td>
                    <td className="p-4 text-gray-600">{item.action}</td>
                    <td className="p-4">
                      <span className={`font-bold ${item.points.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                        {item.points}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-500">{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold text-gray-800">Earning Rules</h3>
            <button 
              onClick={() => setShowRuleModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Add Rule
            </button>
          </div>

          {showRuleModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Add Earning Rule</h3>
                <form onSubmit={handleAddRule} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Action / Trigger</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Watch Video"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newRule.action}
                      onChange={e => setNewRule({...newRule, action: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Points Awarded</label>
                    <input 
                      type="number" 
                      required
                      min="1"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newRule.points}
                      onChange={e => setNewRule({...newRule, points: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="flex justify-end gap-3 mt-6">
                    <button 
                      type="button" 
                      onClick={() => setShowRuleModal(false)}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Save Rule
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                  <th className="p-4 font-semibold">Action / Trigger</th>
                  <th className="p-4 font-semibold">Points Awarded</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-gray-900">{rule.action}</td>
                    <td className="p-4 font-bold text-blue-600">{rule.points} pts</td>
                    <td className="p-4">
                      <button 
                        onClick={() => toggleRuleStatus(rule.id)}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                          rule.status === 'Active' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        }`}
                      >
                        {rule.status}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => deleteRule(rule.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                        title="Delete Rule"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete Rule"
        message="Are you sure you want to delete this reward rule? This action cannot be undone."
      />
    </div>
  );
}
