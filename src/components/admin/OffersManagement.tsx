import React, { useState } from 'react';
import { Search, Plus, Edit, Trash2, Power, PowerOff, Loader2, Tag } from 'lucide-react';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { ConfirmationDialog } from './ConfirmationDialog';

interface OffersManagementProps {
  coupons?: any[];
}

export function OffersManagement({ coupons = [] }: OffersManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ code: '', discount: '', expiry: '', limit: '', shops: 'All Shops' });
  const [selectedCoupons, setSelectedCoupons] = useState<string[]>([]);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const toggleStatus = async (id: string, currentStatus: string) => {
    try {
      await updateDoc(doc(db, 'coupons', id), { 
        status: currentStatus === 'Active' ? 'Inactive' : 'Active' 
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `coupons/${id}`);
    }
  };

  const deleteCoupon = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (deleteTargetId) {
      try {
        await deleteDoc(doc(db, 'coupons', deleteTargetId));
        setShowDeleteConfirm(false);
        setDeleteTargetId(null);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `coupons/${deleteTargetId}`);
      }
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(selectedCoupons.map(id => deleteDoc(doc(db, 'coupons', id))));
      setSelectedCoupons([]);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'coupons/bulk');
    }
  };

  const toggleCouponSelection = (id: string) => {
    setSelectedCoupons(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const toggleSelectAllCoupons = () => {
    if (selectedCoupons.length === filtered.length) {
      setSelectedCoupons([]);
    } else {
      setSelectedCoupons(filtered.map(c => c.id));
    }
  };

  const validateExpiryDate = (date: string) => {
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  };

  const [editingCoupon, setEditingCoupon] = useState<any>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code || !newCoupon.discount || !newCoupon.expiry) return;
    
    if (!validateExpiryDate(newCoupon.expiry)) {
      console.error("Expiry date must be in the future.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingCoupon) {
        await updateDoc(doc(db, 'coupons', editingCoupon.id), {
          ...newCoupon,
          updatedAt: new Date().toISOString()
        });
        setEditingCoupon(null);
      } else {
        await addDoc(collection(db, 'coupons'), {
          ...newCoupon,
          used: 0,
          status: 'Active',
          createdAt: new Date().toISOString()
        });
      }
      setShowModal(false);
      setNewCoupon({ code: '', discount: '', expiry: '', limit: '', shops: 'All Shops' });
    } catch (error) {
      handleFirestoreError(error, editingCoupon ? OperationType.UPDATE : OperationType.CREATE, editingCoupon ? `coupons/${editingCoupon.id}` : 'coupons');
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = (coupon: any) => {
    setEditingCoupon(coupon);
    setNewCoupon(coupon);
    setShowModal(true);
  };

  const filtered = coupons.filter(c => c.code.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Offers & Coupons</h2>
          <p className="text-sm text-gray-500">Manage promotional codes and discounts.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-grow sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search coupons..."
              className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Create Coupon</span>
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., SAVE20"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                  value={newCoupon.code}
                  onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Discount (Amount or %)</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., 20% OFF or $10 OFF"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newCoupon.discount}
                  onChange={e => setNewCoupon({...newCoupon, discount: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                  <input 
                    type="date" 
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newCoupon.expiry}
                    onChange={e => setNewCoupon({...newCoupon, expiry: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Usage Limit</label>
                  <input 
                    type="text" 
                    placeholder="e.g., 1000 or Unlimited"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newCoupon.limit}
                    onChange={e => setNewCoupon({...newCoupon, limit: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Shops</label>
                <select 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={newCoupon.shops}
                  onChange={e => setNewCoupon({...newCoupon, shops: e.target.value})}
                >
                  <option value="All Shops">All Shops</option>
                  <option value="Tech Haven">Tech Haven</option>
                  <option value="Fresh Bites">Fresh Bites</option>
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
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                <th className="p-4"><input type="checkbox" checked={selectedCoupons.length === filtered.length && filtered.length > 0} onChange={toggleSelectAllCoupons} /></th>
                <th className="p-4 font-semibold">Coupon Code</th>
                <th className="p-4 font-semibold">Discount</th>
                <th className="p-4 font-semibold">Expiry Date</th>
                <th className="p-4 font-semibold">Usage (Used/Limit)</th>
                <th className="p-4 font-semibold">Assigned Shops</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4"><input type="checkbox" checked={selectedCoupons.includes(coupon.id)} onChange={() => toggleCouponSelection(coupon.id)} /></td>
                  <td className="p-4">
                    <span className="font-mono font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded border border-gray-200">{coupon.code}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-green-600">{coupon.discount}</span>
                  </td>
                  <td className="p-4 text-gray-600 text-sm">{coupon.expiry}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-gray-200 rounded-full h-2 max-w-[100px]">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: coupon.limit === 'Unlimited' ? '100%' : `${(coupon.used / parseInt(coupon.limit)) * 100}%` }}></div>
                      </div>
                      <span className="text-xs text-gray-500">{coupon.used} / {coupon.limit}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-600">{coupon.shops}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      coupon.status === 'Active' ? 'bg-green-100 text-green-800' : 
                      coupon.status === 'Expired' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {coupon.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openEditModal(coupon)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors" 
                        title="Edit"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => toggleStatus(coupon.id, coupon.status)}
                        className={`p-2 transition-colors ${coupon.status === 'Active' ? 'text-green-600 hover:text-gray-400' : 'text-gray-400 hover:text-green-600'}`} 
                        title={coupon.status === 'Active' ? 'Deactivate' : 'Activate'}
                      >
                        {coupon.status === 'Active' ? <PowerOff className="w-5 h-5" /> : <Power className="w-5 h-5" />}
                      </button>
                      <button 
                        onClick={() => deleteCoupon(coupon.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    No coupons found matching "{searchTerm}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete Coupon"
        message="Are you sure you want to delete this coupon? This action cannot be undone."
      />
    </div>
  );
}
