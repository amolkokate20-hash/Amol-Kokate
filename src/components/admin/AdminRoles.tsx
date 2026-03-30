import React, { useState } from 'react';
import { Shield, Plus, Edit, Trash2, UserCheck, UserX } from 'lucide-react';
import { ConfirmationDialog } from './ConfirmationDialog';

const initialAdmins = [
  { id: 'ADM001', name: 'Admin User', email: 'admin@example.com', role: 'Super Admin', status: 'Active' },
  { id: 'ADM002', name: 'Sub Admin 1', email: 'subadmin1@example.com', role: 'Sub Admin', status: 'Active' },
  { id: 'ADM003', name: 'Sales Manager', email: 'sales@example.com', role: 'Salesman', status: 'Active' },
  { id: 'ADM004', name: 'Shop Owner 1', email: 'shop1@example.com', role: 'Shop Owner Panel', status: 'Inactive' },
];

export function AdminRoles() {
  const [admins, setAdmins] = useState(initialAdmins);
  const [showModal, setShowModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', role: 'Sub Admin' });

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const toggleStatus = (id: string) => {
    setAdmins(admins.map(admin => 
      admin.id === id 
        ? { ...admin, status: admin.status === 'Active' ? 'Inactive' : 'Active' } 
        : admin
    ));
  };

  const deleteAdmin = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (deleteTargetId) {
      setAdmins(admins.filter(admin => admin.id !== deleteTargetId));
      setDeleteTargetId(null);
    }
  };

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.name || !newAdmin.email) return;
    
    const newId = `ADM00${admins.length + 1}`;
    setAdmins([...admins, { ...newAdmin, id: newId, status: 'Active' }]);
    setShowModal(false);
    setNewAdmin({ name: '', email: '', role: 'Sub Admin' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Admin Roles & Permissions</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap font-medium"
        >
          <Plus className="w-5 h-5" />
          Add New Admin
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Admin</h3>
            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newAdmin.name}
                  onChange={e => setNewAdmin({...newAdmin, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  type="email" 
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newAdmin.email}
                  onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={newAdmin.role}
                  onChange={e => setNewAdmin({...newAdmin, role: e.target.value})}
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Sub Admin">Sub Admin</option>
                  <option value="Salesman">Salesman</option>
                  <option value="Shop Owner Panel">Shop Owner Panel</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Save Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <RoleCard title="Super Admin" count={admins.filter(a => a.role === 'Super Admin').length.toString()} description="Full access to all modules and settings." />
        <RoleCard title="Sub Admin" count={admins.filter(a => a.role === 'Sub Admin').length.toString()} description="Access to management modules, no settings." />
        <RoleCard title="Salesman" count={admins.filter(a => a.role === 'Salesman').length.toString()} description="Access to shop and user management." />
        <RoleCard title="Shop Owner Panel" count={admins.filter(a => a.role === 'Shop Owner Panel').length.toString()} description="Access to own shop and offers only." />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Admin Users</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                <th className="p-4 font-semibold">User Details</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {admin.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{admin.name}</p>
                        <p className="text-sm text-gray-500">{admin.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {admin.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      admin.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {admin.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Edit Permissions">
                        <Edit className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => toggleStatus(admin.id)}
                        className={`p-2 transition-colors ${admin.status === 'Active' ? 'text-green-600 hover:text-gray-400' : 'text-gray-400 hover:text-green-600'}`} 
                        title={admin.status === 'Active' ? 'Deactivate' : 'Activate'}
                      >
                        {admin.status === 'Active' ? <UserX className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                      </button>
                      <button 
                        onClick={() => deleteAdmin(admin.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                        title="Delete Admin"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete Admin"
        message="Are you sure you want to delete this admin? This action cannot be undone."
      />
    </div>
  );
}

function RoleCard({ title, count, description }: { title: string, count: string, description: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <Shield className="w-5 h-5 text-blue-500" />
      </div>
      <p className="text-3xl font-bold text-gray-900 mb-2">{count}</p>
      <p className="text-xs text-gray-500">{description}</p>
    </div>
  );
}
