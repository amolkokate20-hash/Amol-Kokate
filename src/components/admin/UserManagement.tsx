import React, { useState } from 'react';
import { Search, Ban, CheckCircle, Plus, Minus, Key, Eye, User, Shield, Wallet, Edit, Trash2, X, Save, Loader2 } from 'lucide-react';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { ConfirmationDialog } from './ConfirmationDialog';

export const initialUsers = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'user', status: 'Active', balance: 150.00, points: 450, joinedDate: '2026-01-15' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'admin', status: 'Active', balance: 0.00, points: 1200, joinedDate: '2026-01-10' },
  { id: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'user', status: 'Blocked', balance: 25.50, points: 150, joinedDate: '2026-02-01' },
];

interface UserManagementProps {
  users?: any[];
}

interface BalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  type: 'add' | 'deduct';
  user: any;
}

function BalanceModal({ isOpen, onClose, onConfirm, type, user }: BalanceModalProps) {
  const [amount, setAmount] = useState('');
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Wallet className="w-5 h-5 text-blue-600" />
            {type === 'add' ? 'Add Balance' : 'Deduct Balance'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              {user?.name?.[0] || 'U'}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">Current Balance: <span className="font-bold text-blue-600">₹{(user?.balance || 0).toFixed(2)}</span></p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              autoFocus
            />
          </div>
        </div>
        <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">Cancel</button>
          <button 
            onClick={() => {
              const val = parseFloat(amount);
              if (!isNaN(val) && val > 0) {
                onConfirm(val);
                setAmount('');
              }
            }}
            disabled={!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0}
            className={`px-4 py-2 text-white rounded-lg transition-colors ${type === 'add' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} disabled:opacity-50`}
          >
            {type === 'add' ? 'Add Funds' : 'Deduct Funds'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onSave: (updatedData: any) => void;
}

function EditUserModal({ isOpen, onClose, user, onSave }: EditUserModalProps) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    contact: user?.contact || '',
    role: user?.role || 'user',
    status: user?.status || 'Active'
  });
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(formData);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Edit className="w-5 h-5 text-blue-600" />
            Edit User Profile
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>
            </div>
          </div>
          <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">Cancel</button>
            <button 
              type="submit"
              disabled={isSaving}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function UserManagement({ users = [] }: UserManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  
  // Modal States
  const [balanceModal, setBalanceModal] = useState<{ isOpen: boolean; type: 'add' | 'deduct'; user: any }>({ isOpen: false, type: 'add', user: null });
  const [editModal, setEditModal] = useState<{ isOpen: boolean; user: any }>({ isOpen: false, user: null });
  const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({ 
    isOpen: false, title: '', message: '', onConfirm: () => {} 
  });

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'Blocked' : 'Active';
    setConfirmDialog({
      isOpen: true,
      title: `${newStatus === 'Blocked' ? 'Block' : 'Unblock'} User`,
      message: `Are you sure you want to ${newStatus === 'Blocked' ? 'block' : 'unblock'} this user?`,
      onConfirm: async () => {
        try {
          await updateDoc(doc(db, 'users', id), { status: newStatus });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${id}`);
        }
      }
    });
  };

  const handleBulkStatusChange = async (newStatus: 'Active' | 'Blocked') => {
    setConfirmDialog({
      isOpen: true,
      title: `Bulk ${newStatus === 'Blocked' ? 'Block' : 'Unblock'}`,
      message: `Are you sure you want to ${newStatus === 'Blocked' ? 'block' : 'unblock'} ${selectedUsers.length} selected users?`,
      onConfirm: async () => {
        try {
          await Promise.all(selectedUsers.map(id => updateDoc(doc(db, 'users', id), { status: newStatus })));
          setSelectedUsers([]);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, 'users/bulk');
        }
      }
    });
  };

  const handleUpdateBalance = async (amount: number) => {
    const { user, type } = balanceModal;
    if (!user) return;

    try {
      const newBalance = type === 'add' ? (user.balance || 0) + amount : Math.max(0, (user.balance || 0) - amount);
      await updateDoc(doc(db, 'users', user.id), { balance: newBalance });
      setBalanceModal({ ...balanceModal, isOpen: false });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.id}`);
    }
  };

  const handleSaveUser = async (updatedData: any) => {
    const { user } = editModal;
    if (!user) return;

    try {
      await updateDoc(doc(db, 'users', user.id), updatedData);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.id}`);
    }
  };

  const handleResetPassword = (id: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Reset Password',
      message: 'Are you sure you want to send a password reset link to this user?',
      onConfirm: () => {
        // In a real app, you'd call Firebase Auth resetPassword
        console.log(`Password reset link sent to user ${id}`);
      }
    });
  };

  const filtered = users.filter(u => 
    (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.email || u.contact || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.id || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
          <p className="text-sm text-gray-500">Manage your application users, balances, and roles.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {selectedUsers.length > 0 && (
            <div className="flex gap-2 mr-2 pr-2 border-r border-gray-200">
              <button onClick={() => handleBulkStatusChange('Blocked')} className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 flex items-center gap-1">
                <Ban className="w-4 h-4" /> Block ({selectedUsers.length})
              </button>
              <button onClick={() => handleBulkStatusChange('Active')} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> Unblock
              </button>
            </div>
          )}
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-xs uppercase tracking-wider">
                <th className="p-4 w-10">
                  <input 
                    type="checkbox" 
                    checked={selectedUsers.length === filtered.length && filtered.length > 0} 
                    onChange={() => {
                      if (selectedUsers.length === filtered.length) setSelectedUsers([]);
                      else setSelectedUsers(filtered.map(u => u.id));
                    }} 
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="p-4 font-semibold">User Info</th>
                <th className="p-4 font-semibold">Contact</th>
                <th className="p-4 font-semibold">Wallet Balance</th>
                <th className="p-4 font-semibold">Points</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="p-4">
                    <input 
                      type="checkbox" 
                      checked={selectedUsers.includes(user.id)} 
                      onChange={() => {
                        setSelectedUsers(prev => prev.includes(user.id) ? prev.filter(u => u !== user.id) : [...prev, user.id]);
                      }} 
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold overflow-hidden border border-gray-200">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          user.name?.[0] || 'U'
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900 leading-none mb-1">{user.name || 'Unknown User'}</span>
                        <span className="text-[10px] text-gray-400 font-mono uppercase tracking-tighter">{user.id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col text-sm">
                      <span className="text-gray-700">{user.email || 'No Email'}</span>
                      <span className="text-gray-400 text-xs">{user.contact || 'No Phone'}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-green-600">₹{(user.balance || 0).toFixed(2)}</span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setBalanceModal({ isOpen: true, type: 'add', user })}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                          title="Add Balance"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={() => setBalanceModal({ isOpen: true, type: 'deduct', user })}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          title="Deduct Balance"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-bold">
                      {user.points || 0}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user.role === 'admin' ? <Shield className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                      {user.role || 'user'}
                    </span>
                  </td>
                  <td className="p-4">
                    <button 
                      onClick={() => toggleStatus(user.id, user.status || 'Active')}
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                        user.status === 'Active' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    >
                      {user.status === 'Active' ? 'Active' : 'Blocked'}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button 
                        onClick={() => setEditModal({ isOpen: true, user })}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                        title="Edit Profile"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleResetPassword(user.id)}
                        className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all" 
                        title="Reset Password"
                      >
                        <Key className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all" title="View Activity">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Search className="w-8 h-8 opacity-20" />
                      <p>No users found matching "{searchTerm}"</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <BalanceModal 
        isOpen={balanceModal.isOpen} 
        onClose={() => setBalanceModal({ ...balanceModal, isOpen: false })}
        onConfirm={handleUpdateBalance}
        type={balanceModal.type}
        user={balanceModal.user}
      />

      <EditUserModal 
        isOpen={editModal.isOpen}
        onClose={() => setEditModal({ ...editModal, isOpen: false })}
        user={editModal.user}
        onSave={handleSaveUser}
      />

      <ConfirmationDialog 
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
      />
    </div>
  );
}
