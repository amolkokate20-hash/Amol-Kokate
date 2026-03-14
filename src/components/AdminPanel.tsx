import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { Plus, Edit2, Trash2, Save, X, Users, Image, List, Settings as SettingsIcon } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { handleFirestoreError, OperationType } from '../App';

interface AdminPanelProps {
  userRole: string;
}

export default function AdminPanel({ userRole }: AdminPanelProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<'categories' | 'banners' | 'settings' | 'users'>('categories');
  const [categories, setCategories] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [users, setUsers] = useState<any[]>([]);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [categoryForm, setCategoryForm] = useState({ id: '', label: '', icon: 'HelpCircle', subcategories: '' });

  const [showBannerModal, setShowBannerModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [bannerForm, setBannerForm] = useState({ id: '', image: '', title: '', subtitle: '', type: 'slider', isPro: false, serviceId: '' });

  useEffect(() => {
    if (userRole !== 'admin' && userRole !== 'sub-admin') return;

    const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'categories'));

    const unsubBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
      setBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'banners'));

    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        setSettings(doc.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/global'));

    let unsubUsers = () => {};
    if (userRole === 'admin') {
      unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
        setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, (error) => handleFirestoreError(error, OperationType.LIST, 'users'));
    }

    return () => {
      unsubCategories();
      unsubBanners();
      unsubSettings();
      unsubUsers();
    };
  }, [userRole]);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      alert('Role updated successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
      alert('Failed to update role');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'global'), settings, { merge: true });
      alert('Settings saved successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
      alert('Failed to save settings');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
      alert('Failed to delete category');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const subcats = categoryForm.subcategories.split(',').map(s => s.trim()).filter(s => s);
      const data = {
        id: categoryForm.id,
        label: categoryForm.label,
        icon: categoryForm.icon,
        subcategories: subcats
      };
      if (editingCategory) {
        await updateDoc(doc(db, 'categories', editingCategory.id), data);
      } else {
        await setDoc(doc(db, 'categories', categoryForm.id), data);
      }
      setShowCategoryModal(false);
      setEditingCategory(null);
    } catch (error) {
      handleFirestoreError(error, editingCategory ? OperationType.UPDATE : OperationType.CREATE, `categories/${editingCategory ? editingCategory.id : categoryForm.id}`);
      alert('Failed to save category');
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      await deleteDoc(doc(db, 'banners', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `banners/${id}`);
      alert('Failed to delete banner');
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        id: bannerForm.id,
        image: bannerForm.image,
        title: bannerForm.title,
        subtitle: bannerForm.subtitle,
        type: bannerForm.type,
        isPro: bannerForm.isPro,
        serviceId: bannerForm.serviceId
      };
      if (editingBanner) {
        await updateDoc(doc(db, 'banners', editingBanner.id), data);
      } else {
        await setDoc(doc(db, 'banners', bannerForm.id), data);
      }
      setShowBannerModal(false);
      setEditingBanner(null);
    } catch (error) {
      handleFirestoreError(error, editingBanner ? OperationType.UPDATE : OperationType.CREATE, `banners/${editingBanner ? editingBanner.id : bannerForm.id}`);
      alert('Failed to save banner');
    }
  };

  return (
    <div className="p-4 mb-20">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <SettingsIcon className="w-6 h-6 text-[#D32F2F]" />
        Admin Dashboard
      </h2>

      <div className="flex overflow-x-auto gap-2 mb-6 pb-2 no-scrollbar">
        {['categories', 'banners', 'settings', 'users'].map((tab) => (
          (tab !== 'users' || userRole === 'admin') && (
            <button
              key={tab}
              onClick={() => setActiveAdminTab(tab as any)}
              className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === tab ? 'bg-[#D32F2F] text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          )
        ))}
      </div>

      {activeAdminTab === 'settings' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-4">Global Settings</h3>
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">News Ticker Text</label>
              <textarea
                value={settings.tickerText || ''}
                onChange={(e) => setSettings({ ...settings, tickerText: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                rows={3}
                placeholder="Enter news ticker text..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">City Banner Image URL</label>
              <input
                type="text"
                value={settings.cityBannerImage || ''}
                onChange={(e) => setSettings({ ...settings, cityBannerImage: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                placeholder="Enter image URL for city change banner..."
              />
            </div>
            <button type="submit" className="bg-[#D32F2F] text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Settings
            </button>
          </form>
        </div>
      )}

      {activeAdminTab === 'users' && userRole === 'admin' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-4">Manage Users</h3>
          <div className="space-y-4">
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                <div>
                  <p className="font-bold text-gray-800">{u.displayName || 'Unknown'}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <select
                  value={u.role || 'user'}
                  onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                  className="p-2 border border-gray-200 rounded-lg text-sm outline-none"
                >
                  <option value="user">User</option>
                  <option value="salesman">Salesman</option>
                  <option value="sub-admin">Sub Admin</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeAdminTab === 'categories' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Categories</h3>
            <button 
              onClick={() => {
                setEditingCategory(null);
                setCategoryForm({ id: '', label: '', icon: 'HelpCircle', subcategories: '' });
                setShowCategoryModal(true);
              }}
              className="bg-[#D32F2F] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          <div className="space-y-4">
            {categories.map(cat => {
              const Icon = (LucideIcons as any)[cat.icon] || LucideIcons.HelpCircle;
              return (
                <div key={cat.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-50 text-[#D32F2F] rounded-full flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{cat.label}</p>
                      <p className="text-xs text-gray-500">{cat.subcategories?.length || 0} subcategories</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setEditingCategory(cat);
                        setCategoryForm({
                          id: cat.id,
                          label: cat.label,
                          icon: cat.icon,
                          subcategories: (cat.subcategories || []).join(', ')
                        });
                        setShowCategoryModal(true);
                      }}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeAdminTab === 'banners' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Banners</h3>
            <button 
              onClick={() => {
                setEditingBanner(null);
                setBannerForm({ id: '', image: '', title: '', subtitle: '', type: 'slider', isPro: false, serviceId: '' });
                setShowBannerModal(true);
              }}
              className="bg-[#D32F2F] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          <div className="space-y-4">
            {banners.map(banner => (
              <div key={banner.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <img src={banner.image} alt={banner.title} className="w-16 h-10 object-cover rounded-lg" />
                  <div>
                    <p className="font-bold text-gray-800">{banner.title}</p>
                    <p className="text-xs text-gray-500 capitalize">{banner.type} Banner</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setEditingBanner(banner);
                      setBannerForm({
                        id: banner.id,
                        image: banner.image,
                        title: banner.title,
                        subtitle: banner.subtitle || '',
                        type: banner.type,
                        isPro: banner.isPro || false,
                        serviceId: banner.serviceId || ''
                      });
                      setShowBannerModal(true);
                    }}
                    className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDeleteBanner(banner.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6">
            <h3 className="text-xl font-bold mb-4">{editingCategory ? 'Edit Category' : 'Add Category'}</h3>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <input type="text" placeholder="Category ID (e.g. food)" value={categoryForm.id} onChange={e => setCategoryForm({...categoryForm, id: e.target.value})} className="w-full p-3 border rounded-xl" required disabled={!!editingCategory} />
              <input type="text" placeholder="Label (e.g. Food Zone)" value={categoryForm.label} onChange={e => setCategoryForm({...categoryForm, label: e.target.value})} className="w-full p-3 border rounded-xl" required />
              <input type="text" placeholder="Icon Name (e.g. Utensils)" value={categoryForm.icon} onChange={e => setCategoryForm({...categoryForm, icon: e.target.value})} className="w-full p-3 border rounded-xl" required />
              <textarea placeholder="Subcategories (comma separated)" value={categoryForm.subcategories} onChange={e => setCategoryForm({...categoryForm, subcategories: e.target.value})} className="w-full p-3 border rounded-xl" rows={3} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCategoryModal(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-[#D32F2F] text-white font-bold rounded-xl">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Banner Modal */}
      {showBannerModal && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6">
            <h3 className="text-xl font-bold mb-4">{editingBanner ? 'Edit Banner' : 'Add Banner'}</h3>
            <form onSubmit={handleSaveBanner} className="space-y-4">
              <input type="text" placeholder="Banner ID (e.g. b1)" value={bannerForm.id} onChange={e => setBannerForm({...bannerForm, id: e.target.value})} className="w-full p-3 border rounded-xl" required disabled={!!editingBanner} />
              <input type="text" placeholder="Image URL" value={bannerForm.image} onChange={e => setBannerForm({...bannerForm, image: e.target.value})} className="w-full p-3 border rounded-xl" required />
              <input type="text" placeholder="Title" value={bannerForm.title} onChange={e => setBannerForm({...bannerForm, title: e.target.value})} className="w-full p-3 border rounded-xl" required />
              <input type="text" placeholder="Subtitle" value={bannerForm.subtitle} onChange={e => setBannerForm({...bannerForm, subtitle: e.target.value})} className="w-full p-3 border rounded-xl" />
              <select value={bannerForm.type} onChange={e => setBannerForm({...bannerForm, type: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="slider">Slider Banner</option>
                <option value="city">City Banner</option>
              </select>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={bannerForm.isPro} onChange={e => setBannerForm({...bannerForm, isPro: e.target.checked})} />
                Is Pro Banner
              </label>
              <input type="text" placeholder="Service ID (Optional)" value={bannerForm.serviceId} onChange={e => setBannerForm({...bannerForm, serviceId: e.target.value})} className="w-full p-3 border rounded-xl" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowBannerModal(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-[#D32F2F] text-white font-bold rounded-xl">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

