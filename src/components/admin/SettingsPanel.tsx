import React, { useState, useEffect } from 'react';
import { Save, Settings, Percent, Users, Gift, Link, CheckCircle2, Image as ImageIcon, MapPin, User as UserIcon, Plus, Trash2, Edit2, Upload } from 'lucide-react';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';

import { initialCities } from '../../migrate';

export function SettingsPanel() {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [cities, setCities] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [newCityName, setNewCityName] = useState('');
  const [showAddBannerModal, setShowAddBannerModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '', image: '', link: '' });

  const displayCities = cities.length > 0 ? cities : initialCities;

  const handleAddCity = async () => {
    if (!newCityName.trim()) return;
    try {
      await addDoc(collection(db, 'cities'), { name: newCityName.trim() });
      setNewCityName('');
    } catch (error) {
      console.error("Error adding city:", error);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCity) return;
    try {
      if (editingBanner) {
        await updateDoc(doc(db, 'banners', editingBanner.id), { ...bannerForm });
      } else {
        await addDoc(collection(db, 'banners'), { ...bannerForm, cityId: selectedCity });
      }
      setShowAddBannerModal(false);
      setEditingBanner(null);
      setBannerForm({ title: '', subtitle: '', image: '', link: '' });
    } catch (error) {
      console.error("Error saving banner:", error);
    }
  };

  useEffect(() => {
    const unsubCities = onSnapshot(collection(db, 'cities'), (snapshot) => {
      setCities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
      setBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => {
      unsubCities();
      unsubBanners();
    };
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6 relative">
      {showToast && (
        <div className="absolute top-0 right-0 bg-green-100 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2 shadow-sm z-50">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-medium">Settings saved successfully!</span>
        </div>
      )}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Settings Panel</h2>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap font-medium disabled:opacity-70"
        >
          <Save className="w-5 h-5" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Add/Edit Banner Modal */}
      {showAddBannerModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold">{editingBanner ? 'Edit Banner' : 'Add New Banner'}</h3>
              <button onClick={() => setShowAddBannerModal(false)} className="text-gray-400 hover:text-gray-600">
                <Trash2 className="w-5 h-5 hidden" /> {/* Just for spacing or use X icon if imported */}
                <span className="text-xl leading-none">&times;</span>
              </button>
            </div>
            <form onSubmit={handleSaveBanner} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input 
                  type="text" required
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={bannerForm.title} 
                  onChange={e => setBannerForm({...bannerForm, title: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={bannerForm.subtitle} 
                  onChange={e => setBannerForm({...bannerForm, subtitle: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                <div className="flex gap-2">
                  <input 
                    type="url" required
                    placeholder="Image URL or upload"
                    className="flex-grow px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={bannerForm.image} 
                    onChange={e => setBannerForm({...bannerForm, image: e.target.value})} 
                  />
                  <label className="cursor-pointer bg-gray-100 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-200 flex items-center justify-center">
                    <Upload className="w-5 h-5 text-gray-600" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const { uploadImageToStorage } = await import('../../lib/storage');
                            const path = `banners/temp_${Date.now()}`;
                            const url = await uploadImageToStorage(file, path);
                            setBannerForm({...bannerForm, image: url});
                          } catch (error) {
                            console.error("Error uploading banner image:", error);
                            alert("Failed to upload image.");
                          }
                        }
                      }} 
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link (Optional)</label>
                <input 
                  type="url" 
                  placeholder="https://..."
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={bannerForm.link} 
                  onChange={e => setBannerForm({...bannerForm, link: e.target.value})} 
                />
              </div>
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                {editingBanner ? 'Save Changes' : 'Add Banner'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <nav className="flex flex-col">
              <button
                onClick={() => setActiveTab('general')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <Settings className="w-5 h-5" />
                App Configuration
              </button>
              <button
                onClick={() => setActiveTab('commission')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'commission' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <Percent className="w-5 h-5" />
                Commission %
              </button>
              <button
                onClick={() => setActiveTab('referral')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'referral' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <Users className="w-5 h-5" />
                Referral Settings
              </button>
              <button
                onClick={() => setActiveTab('rewards')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'rewards' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <Gift className="w-5 h-5" />
                Reward Rules
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <UserIcon className="w-5 h-5" />
                Admin Profile
              </button>
              <button
                onClick={() => setActiveTab('banners')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'banners' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <ImageIcon className="w-5 h-5" />
                Banner Management
              </button>
              <button
                onClick={() => setActiveTab('cities')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'cities' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <MapPin className="w-5 h-5" />
                City Management
              </button>
              <button
                onClick={() => setActiveTab('api')}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'api' ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <Link className="w-5 h-5" />
                API Settings
              </button>
            </nav>
          </div>
        </div>

        <div className="flex-grow">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">App Configuration</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">App Name</label>
                    <input type="text" defaultValue="My Rewards App" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Support Email</label>
                    <input type="email" defaultValue="support@example.com" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Maintenance Mode</label>
                    <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white">
                      <option value="off">Off</option>
                      <option value="on">On</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Default Currency</label>
                    <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white">
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'commission' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">Commission Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Default Shop Commission (%)</label>
                    <input type="number" defaultValue="10" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Withdrawal Fee (%)</label>
                    <input type="number" defaultValue="2" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Withdrawal Amount</label>
                    <input type="number" defaultValue="50" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'referral' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">Referral Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Referrer Bonus (Points)</label>
                    <input type="number" defaultValue="500" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Referee Bonus (Points)</label>
                    <input type="number" defaultValue="200" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Referrals per User</label>
                    <input type="number" defaultValue="100" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'rewards' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">Reward Rules</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Points to Currency Ratio (e.g., 100 pts = $1)</label>
                    <input type="number" defaultValue="100" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Daily Login Bonus (Points)</label>
                    <input type="number" defaultValue="10" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">Admin Profile</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input type="text" disabled value={auth.currentUser?.displayName || 'Admin User'} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" disabled value={auth.currentUser?.email || 'admin@example.com'} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                    <input type="text" disabled value="Super Admin" className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'banners' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">Banner Management</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select City</label>
                  <select 
                    value={selectedCity} 
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">Select a city</option>
                    {displayCities.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}
                  </select>
                </div>
                {selectedCity && (
                  <div className="grid grid-cols-1 gap-6">
                    {banners.filter(b => b.cityId === selectedCity).map(banner => (
                      <div key={banner.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <img src={banner.image} alt={banner.title} className="w-16 h-16 object-cover rounded" />
                        <div className="flex-grow">
                          <p className="font-medium">{banner.title}</p>
                          <p className="text-sm text-gray-500">{banner.subtitle}</p>
                        </div>
                        <button 
                          onClick={() => {
                            setEditingBanner(banner);
                            setBannerForm({ title: banner.title, subtitle: banner.subtitle, image: banner.image, link: banner.link || '' });
                            setShowAddBannerModal(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button onClick={() => deleteDoc(doc(db, 'banners', banner.id))} className="p-2 text-red-600 hover:bg-red-100 rounded-lg"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    ))}
                    <button 
                      onClick={() => {
                        setEditingBanner(null);
                        setBannerForm({ title: '', subtitle: '', image: '', link: '' });
                        setShowAddBannerModal(true);
                      }}
                      className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600"
                    >
                      <Plus className="w-5 h-5" /> Add New Banner
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'cities' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">City Management</h3>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Add New City</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="City Name" 
                        className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={newCityName}
                        onChange={(e) => setNewCityName(e.target.value)}
                      />
                      <button 
                        onClick={handleAddCity}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Current Cities</h4>
                    <div className="space-y-2">
                      {displayCities.map(city => (
                        <div key={city.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <span>{city.name}</span>
                          <button 
                            onClick={() => deleteDoc(doc(db, 'cities', city.id))}
                            className="text-red-600 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      {displayCities.length === 0 && (
                        <p className="text-sm text-gray-500">No cities added yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-4">API Settings</h3>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment Gateway API Key</label>
                    <input type="password" defaultValue="sk_test_1234567890abcdef" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">SMS Gateway API Key</label>
                    <input type="password" defaultValue="sms_test_0987654321fedcba" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
