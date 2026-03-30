import React, { useState, useMemo } from 'react';
import { Search, CheckCircle, XCircle, Edit, Trash2, MapPin, Phone, Mail, Image as ImageIcon, X, Save, Loader2, Navigation, Upload, Store, Tag, Plus } from 'lucide-react';
import { doc, updateDoc, deleteDoc, addDoc, collection } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { ConfirmationDialog } from './ConfirmationDialog';
import { uploadImageToStorage } from '../../lib/storage';

interface BusinessManagementProps {
  categoriesData?: any[];
  shops?: any[];
  citiesData?: any[];
}

export function BusinessManagement({ categoriesData = [], shops = [], citiesData = [] }: BusinessManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [selectedSubCategoryFilter, setSelectedSubCategoryFilter] = useState('All');
  
  // Edit Modal State
  const [editingShop, setEditingShop] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddSubcategoryModal, setShowAddSubcategoryModal] = useState(false);
  const [showAddBusinessModal, setShowAddBusinessModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newBusiness, setNewBusiness] = useState({
    name: '',
    owner: '',
    description: '',
    category: '',
    subCategory: '',
    phone: '',
    email: '',
    location: '',
    cityId: '',
    banner: '',
    detailsImage: '',
    status: 'Pending',
    businessType: 'Free',
    trialPeriod: '',
    trialEndDate: '',
    expiryDateType: 'Custom Date',
    expiryDate: ''
  });
  const [newCategory, setNewCategory] = useState({ name: '', icon: '' });
  const [newSubcategory, setNewSubcategory] = useState({ parentId: '', name: '' });

  const handleApprove = async (id: string) => {
    try {
      await updateDoc(doc(db, 'businesses', id), { status: 'Approved' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `businesses/${id}`);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'categories'), {
        name: newCategory.name,
        label: newCategory.name,
        icon: newCategory.icon,
        subcategories: []
      });
      setShowAddCategoryModal(false);
      setNewCategory({ name: '', icon: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'categories');
    }
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parentCategory = categoriesData.find(c => c.id === newSubcategory.parentId);
      if (!parentCategory) {
        console.error("Parent category not found.");
        return;
      }
      const subcategories = parentCategory.subcategories || [];
      await updateDoc(doc(db, 'categories', newSubcategory.parentId), {
        subcategories: [...subcategories, newSubcategory.name]
      });
      setShowAddSubcategoryModal(false);
      setNewSubcategory({ parentId: '', name: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `categories/${newSubcategory.parentId}`);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await updateDoc(doc(db, 'businesses', id), { status: 'Rejected' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `businesses/${id}`);
    }
  };

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (deleteTargetId) {
      try {
        await deleteDoc(doc(db, 'businesses', deleteTargetId));
        setShowDeleteConfirm(false);
        setDeleteTargetId(null);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `businesses/${deleteTargetId}`);
      }
    }
  };

  const openEditModal = (shop: any) => {
    console.log("Opening edit modal for:", shop);
    setEditingShop({ ...shop });
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setEditingShop(null);
    setShowEditModal(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShop) return;
    
    setIsSaving(true);
    try {
      const shopRef = doc(db, 'businesses', editingShop.id);
      const { id, ...updateData } = editingShop;
      await updateDoc(shopRef, {
        ...updateData,
        updatedAt: new Date().toISOString()
      });
      closeEditModal();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `businesses/${editingShop.id}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!newBusiness.expiryDate) {
      alert("Expiry date is required.");
      return;
    }
    const expiryDate = new Date(newBusiness.expiryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (expiryDate < today) {
      alert("Expiry date must be in the future.");
      return;
    }

    let actualTrialEndDate: Date | null = null;
    if (newBusiness.trialPeriod) {
      actualTrialEndDate = new Date();
      if (newBusiness.trialPeriod === '15 days') {
        actualTrialEndDate.setDate(actualTrialEndDate.getDate() + 15);
      } else if (newBusiness.trialPeriod === '3 months') {
        actualTrialEndDate.setMonth(actualTrialEndDate.getMonth() + 3);
      } else if (newBusiness.trialPeriod === '6 months') {
        actualTrialEndDate.setMonth(actualTrialEndDate.getMonth() + 6);
      } else if (newBusiness.trialPeriod === '9 months') {
        actualTrialEndDate.setMonth(actualTrialEndDate.getMonth() + 9);
      } else if (newBusiness.trialPeriod === '1 year') {
        actualTrialEndDate.setFullYear(actualTrialEndDate.getFullYear() + 1);
      } else if (newBusiness.trialPeriod === 'Custom Date' && newBusiness.trialEndDate) {
        actualTrialEndDate = new Date(newBusiness.trialEndDate);
      }
      
      if (actualTrialEndDate && expiryDate < actualTrialEndDate) {
        alert("Expiry date must be after the trial period ends.");
        return;
      }
    }

    if (['Pro Contact', 'Gold'].includes(newBusiness.businessType)) {
        if (!newBusiness.banner || !newBusiness.detailsImage || !newBusiness.phone || !newBusiness.email) {
            alert("Banner, Details Image, Phone, and Email are mandatory for Pro Contact or Gold business types.");
            return;
        }
    }

    let status = newBusiness.status;
    if (actualTrialEndDate) {
        if (expiryDate > actualTrialEndDate) {
            // If they have a trial and it expires before the full expiry, we might keep it pending or whatever the user selected.
            // The previous logic set it to 'Inactive' if expiryDate > fifteenDaysFromNow, which was weird.
            // Let's just keep the selected status.
        }
    }

    setIsSaving(true);
    try {
      await addDoc(collection(db, 'businesses'), {
        ...newBusiness,
        trialEndDate: actualTrialEndDate ? actualTrialEndDate.toISOString() : null,
        cityId: newBusiness.cityId,
        status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      setShowAddBusinessModal(false);
      setNewBusiness({
        name: '',
        owner: '',
        description: '',
        category: '',
        subCategory: '',
        phone: '',
        email: '',
        location: '',
        cityId: '',
        banner: '',
        detailsImage: '',
        status: 'Pending',
        businessType: 'Free',
        trialPeriod: '',
        trialEndDate: '',
        expiryDateType: 'Custom Date',
        expiryDate: ''
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'businesses');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'banner' | 'detailsImage') => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const path = `businesses/${editingShop.id}/${field}_${Date.now()}`;
        const url = await uploadImageToStorage(file, path);
        setEditingShop({ ...editingShop, [field]: url });
      } catch (error) {
        console.error("Error uploading image:", error);
        alert("Failed to upload image.");
      }
    }
  };

  const handleCaptureLocationAdd = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setNewBusiness({ ...newBusiness, location: `${latitude}, ${longitude}` });
        },
        (error) => {
          console.error("Unable to retrieve your location", error);
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
    }
  };

  const handleCaptureLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setEditingShop({ ...editingShop, location: `${latitude}, ${longitude}` });
        },
        (error) => {
          console.error("Unable to retrieve your location", error);
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
    }
  };

  const handleImageUploadAdd = async (e: React.ChangeEvent<HTMLInputElement>, field: 'banner' | 'detailsImage') => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const path = `businesses/temp/${field}_${Date.now()}`;
        const url = await uploadImageToStorage(file, path);
        setNewBusiness({ ...newBusiness, [field]: url });
      } catch (error) {
        console.error("Error uploading image:", error);
        alert("Failed to upload image.");
      }
    }
  };

  // Filter Logic
  const filteredShops = useMemo(() => {
    return shops.filter(s => {
      const matchesSearch = (s.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                            (s.owner || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      let shopCategory = s.category;
      if (!shopCategory && s.categoryId) {
        const cat = categoriesData.find(c => c.id === s.categoryId);
        shopCategory = cat ? (cat.label || cat.name) : s.categoryId;
      }

      const shopSubCategory = s.subCategory || s.subcategoryId;

      const matchesCategory = selectedCategoryFilter === 'All' || shopCategory === selectedCategoryFilter;
      const matchesSubCategory = selectedSubCategoryFilter === 'All' || shopSubCategory === selectedSubCategoryFilter;
      
      return matchesSearch && matchesCategory && matchesSubCategory;
    });
  }, [shops, searchTerm, selectedCategoryFilter, selectedSubCategoryFilter, categoriesData]);

  // Dynamic subcategories for filters
  const filterSubCategories = useMemo(() => {
    if (selectedCategoryFilter === 'All') return [];
    const cat = categoriesData.find(c => c.label === selectedCategoryFilter || c.name === selectedCategoryFilter);
    return cat && cat.subcategories ? cat.subcategories : [];
  }, [selectedCategoryFilter, categoriesData]);

  // Dynamic subcategories for Add Business modal
  const addSubCategories = useMemo(() => {
    const cat = categoriesData.find(c => c.label === newBusiness.category || c.name === newBusiness.category);
    return cat && cat.subcategories ? cat.subcategories : [];
  }, [newBusiness.category, categoriesData]);

  // Dynamic subcategories for edit modal
  const editSubCategories = useMemo(() => {
    let shopCategory = editingShop?.category;
    if (!shopCategory && editingShop?.categoryId) {
      const cat = categoriesData.find(c => c.id === editingShop.categoryId);
      shopCategory = cat ? (cat.label || cat.name) : editingShop.categoryId;
    }
    if (!editingShop || !shopCategory) return [];
    const cat = categoriesData.find(c => c.label === shopCategory || c.name === shopCategory);
    return cat && cat.subcategories ? cat.subcategories : [];
  }, [editingShop?.category, editingShop?.categoryId, categoriesData]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-gray-800">Business Management</h2>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowAddCategoryModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors">
              <Tag className="w-3.5 h-3.5" /> Add Category
            </button>
            <button onClick={() => setShowAddSubcategoryModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Add Sub-category
            </button>
            <button onClick={() => setShowAddBusinessModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">
              <Store className="w-3.5 h-3.5" /> Add Business
            </button>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          <div className="relative flex-grow sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search shops or owners..."
              className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            className="px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
            value={selectedCategoryFilter}
            onChange={(e) => {
              setSelectedCategoryFilter(e.target.value);
              setSelectedSubCategoryFilter('All');
            }}
          >
            <option value="All">All Categories</option>
            {categoriesData.map(cat => (
              <option key={cat.id} value={cat.label || cat.name}>{cat.label || cat.name}</option>
            ))}
          </select>

          <select 
            className="px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-400 text-sm"
            value={selectedSubCategoryFilter}
            onChange={(e) => setSelectedSubCategoryFilter(e.target.value)}
            disabled={selectedCategoryFilter === 'All'}
          >
            <option value="All">All Sub-categories</option>
            {filterSubCategories.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                <th className="p-4 font-semibold">Shop Details</th>
                <th className="p-4 font-semibold">Owner Info</th>
                <th className="p-4 font-semibold">Category & Sub</th>
                <th className="p-4 font-semibold">Contact & Location</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredShops.map((shop) => {
                let displayCategory = shop.category;
                if (!displayCategory && shop.categoryId) {
                  const cat = categoriesData.find(c => c.id === shop.categoryId);
                  displayCategory = cat ? (cat.label || cat.name) : shop.categoryId;
                }
                const displaySubCategory = shop.subCategory || shop.subcategoryId;

                return (
                <tr key={shop.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0 flex items-center justify-center">
                        {shop.detailsImage ? (
                          <img src={shop.detailsImage || 'https://picsum.photos/seed/business/400/300'} alt={shop.name} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://picsum.photos/seed/business/400/300')} />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{shop.name}</span>
                        <span className="text-xs text-gray-500 font-mono">{shop.id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-medium text-gray-700">{shop.owner}</td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 w-fit">
                        {displayCategory}
                      </span>
                      <span className="text-xs text-gray-500 ml-1">↳ {displaySubCategory}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-gray-400" />
                        {shop.phone}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        <span className="truncate max-w-[150px]" title={shop.location}>{shop.location}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      shop.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      shop.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {shop.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      {shop.status === 'Pending' && (
                        <>
                          <button 
                            onClick={() => handleApprove(shop.id)}
                            className="p-2 text-gray-400 hover:text-green-600 transition-colors" 
                            title="Approve Shop"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleReject(shop.id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                            title="Reject Shop"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => openEditModal(shop)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors" 
                        title="Edit Details"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(shop.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                        title="Remove Listing"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
              {filteredShops.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No shops found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Category Modal */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold">Add New Category</h3>
              <button onClick={() => setShowAddCategoryModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddCategory} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Category Name</label>
                <input type="text" className="w-full px-3 py-2 border rounded-lg" required value={newCategory.name} onChange={e => setNewCategory({...newCategory, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Icon Name</label>
                <input type="text" className="w-full px-3 py-2 border rounded-lg" placeholder="e.g., Store" value={newCategory.icon} onChange={e => setNewCategory({...newCategory, icon: e.target.value})} />
              </div>
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save Category</button>
            </form>
          </div>
        </div>
      )}

      {/* Add Subcategory Modal */}
      {showAddSubcategoryModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold">Add New Subcategory</h3>
              <button onClick={() => setShowAddSubcategoryModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddSubcategory} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Parent Category</label>
                <select className="w-full px-3 py-2 border rounded-lg" required value={newSubcategory.parentId} onChange={e => setNewSubcategory({...newSubcategory, parentId: e.target.value})}>
                  <option value="">Select Parent</option>
                  {categoriesData.map(c => <option key={c.id} value={c.id}>{c.label || c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Subcategory Name</label>
                <input type="text" className="w-full px-3 py-2 border rounded-lg" required value={newSubcategory.name} onChange={e => setNewSubcategory({...newSubcategory, name: e.target.value})} />
              </div>
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save Subcategory</button>
            </form>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete Business"
        message="Are you sure you want to delete this business? This action cannot be undone."
      />

      {/* Edit Business Modal */}
      {showEditModal && editingShop && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl my-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white rounded-t-xl z-10">
              <h3 className="text-xl font-bold text-gray-900">Business Details</h3>
              <button onClick={closeEditModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSaveEdit} className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left Column - Basic Info & Categorization */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 border-b pb-1">Basic Information</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                      <input 
                        type="text" required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editingShop.name || ''}
                        onChange={e => {
                          console.log("Editing shop name:", e.target.value);
                          setEditingShop({...editingShop, name: e.target.value});
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name</label>
                      <input 
                        type="text" required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editingShop.owner}
                        onChange={e => setEditingShop({...editingShop, owner: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea 
                      rows={2} required
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                      value={editingShop.description}
                      onChange={e => setEditingShop({...editingShop, description: e.target.value})}
                    />
                  </div>

                  <h4 className="text-lg font-semibold text-gray-800 border-b pb-1 pt-2">Categorization & Status</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={(() => {
                          let cat = editingShop.category;
                          if (!cat && editingShop.categoryId) {
                            const c = categoriesData.find(c => c.id === editingShop.categoryId);
                            cat = c ? (c.label || c.name) : editingShop.categoryId;
                          }
                          return cat || '';
                        })()}
                        onChange={e => {
                          const newCat = e.target.value;
                          const catData = categoriesData.find(c => c.label === newCat || c.name === newCat);
                          setEditingShop({
                            ...editingShop, 
                            category: newCat,
                            categoryId: catData ? catData.id : newCat,
                            subCategory: catData && catData.subcategories ? catData.subcategories[0] : '',
                            subcategoryId: catData && catData.subcategories ? catData.subcategories[0] : ''
                          });
                        }}
                      >
                        <option value="">Select Category</option>
                        {categoriesData.map(cat => (
                          <option key={cat.id} value={cat.label || cat.name}>{cat.label || cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sub-category</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={editingShop.subCategory || editingShop.subcategoryId || ''}
                        onChange={e => setEditingShop({...editingShop, subCategory: e.target.value, subcategoryId: e.target.value})}
                      >
                        <option value="">Select Sub-category</option>
                        {editSubCategories.map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={editingShop.cityId || ''}
                        onChange={e => setEditingShop({...editingShop, cityId: e.target.value})}
                        required
                      >
                        <option value="">Select City</option>
                        {citiesData.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={editingShop.status || 'Pending'}
                        onChange={e => setEditingShop({...editingShop, status: e.target.value})}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  <h4 className="text-lg font-semibold text-gray-800 border-b pb-1 pt-2">Contact & Location</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                          type="text" required
                          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={editingShop.phone}
                          onChange={e => setEditingShop({...editingShop, phone: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                          type="email" required
                          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={editingShop.email}
                          onChange={e => setEditingShop({...editingShop, email: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Contact</label>
                      <input 
                        type="text"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editingShop.contact || ''}
                        onChange={e => setEditingShop({...editingShop, contact: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pro Contact</label>
                      <input 
                        type="text"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editingShop.proContact || ''}
                        onChange={e => setEditingShop({...editingShop, proContact: e.target.value})}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pro Contact Details Page</label>
                      <input 
                        type="text"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editingShop.proContactDetailsPage || ''}
                        onChange={e => setEditingShop({...editingShop, proContactDetailsPage: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-sm font-medium text-gray-700">Full Address</label>
                      <button 
                        type="button" 
                        onClick={handleCaptureLocation}
                        className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        <Navigation className="w-3 h-3" />
                        Capture Location
                      </button>
                    </div>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                      <textarea 
                        rows={2} required
                        className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        value={editingShop.location}
                        onChange={e => setEditingShop({...editingShop, location: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column - Media & Images */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 border-b pb-1">Media & Images</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Banner Image (URL or Upload)</label>
                    <div className="flex gap-2 mb-2">
                      <div className="relative flex-grow">
                        <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                          type="text"
                          placeholder="https://..."
                          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={editingShop.banner || ''}
                          onChange={e => setEditingShop({...editingShop, banner: e.target.value})}
                        />
                      </div>
                      <label className="cursor-pointer flex items-center justify-center px-3 py-1.5 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors">
                        <Upload className="w-4 h-4 text-gray-600" />
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => handleImageUpload(e, 'banner')}
                        />
                      </label>
                    </div>
                    {/* Banner Preview */}
                    <div className="w-full h-24 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative">
                      {editingShop.banner ? (
                        <img src={editingShop.banner || 'https://picsum.photos/seed/business/800/200'} alt="Banner Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://picsum.photos/seed/business/800/200')} />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">No banner image</div>
                      )}
                      <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">Banner Preview</div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Details Page Image (URL or Upload)</label>
                    <div className="flex gap-2 mb-2">
                      <div className="relative flex-grow">
                        <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                          type="text"
                          placeholder="https://..."
                          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={editingShop.detailsImage || ''}
                          onChange={e => setEditingShop({...editingShop, detailsImage: e.target.value})}
                        />
                      </div>
                      <label className="cursor-pointer flex items-center justify-center px-3 py-1.5 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors">
                        <Upload className="w-4 h-4 text-gray-600" />
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => handleImageUpload(e, 'detailsImage')}
                        />
                      </label>
                    </div>
                    {/* Details Image Preview */}
                    <div className="w-full h-32 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative">
                      {editingShop.detailsImage ? (
                        <img src={editingShop.detailsImage || 'https://picsum.photos/seed/business/400/300'} alt="Details Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://picsum.photos/seed/business/400/300')} />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">No details image</div>
                      )}
                      <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">Details Image Preview</div>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mt-2">
                    <h5 className="text-xs font-semibold text-blue-800 mb-1">Image Guidelines</h5>
                    <ul className="text-[11px] text-blue-700 list-disc pl-4 space-y-0.5">
                      <li>Banner images should be wide (e.g., 800x200px).</li>
                      <li>Details images should be standard ratio (e.g., 400x300px).</li>
                      <li>Use high-quality URLs or upload directly.</li>
                    </ul>
                  </div>

                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
                <button 
                  type="button" 
                  onClick={closeEditModal}
                  className="px-4 py-2 text-sm text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-sm bg-blue-600 font-medium text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Business Modal */}
      {showAddBusinessModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl my-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white rounded-t-xl z-10">
              <h3 className="text-xl font-bold text-gray-900">Add New Business</h3>
              <button onClick={() => setShowAddBusinessModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAddBusiness} className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left Column */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                      <input 
                        type="text" required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newBusiness.name}
                        onChange={e => setNewBusiness({...newBusiness, name: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name</label>
                      <input 
                        type="text" required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newBusiness.owner}
                        onChange={e => setNewBusiness({...newBusiness, owner: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea 
                      rows={2} required
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                      value={newBusiness.description}
                      onChange={e => setNewBusiness({...newBusiness, description: e.target.value})}
                    />
                  </div>

                  <h4 className="text-lg font-semibold text-gray-800 border-b pb-1 pt-2">Categorization, Type & Status</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={newBusiness.category}
                        onChange={e => {
                          const newCat = e.target.value;
                          setNewBusiness({...newBusiness, category: newCat});
                        }}
                      >
                        <option value="">Select Category</option>
                        {categoriesData.map(cat => (
                          <option key={cat.id} value={cat.label || cat.name}>{cat.label || cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sub-category</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={newBusiness.subCategory}
                        onChange={e => setNewBusiness({...newBusiness, subCategory: e.target.value})}
                      >
                        <option value="">Select Sub-category</option>
                        {addSubCategories.map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2">
                       <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                       <select 
                         className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                         value={newBusiness.cityId}
                         onChange={e => setNewBusiness({...newBusiness, cityId: e.target.value})}
                         required
                       >
                         <option value="">Select City</option>
                         {citiesData.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}
                       </select>
                     </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Trial Period</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={newBusiness.trialPeriod}
                        onChange={e => setNewBusiness({...newBusiness, trialPeriod: e.target.value})}
                      >
                        <option value="">No Trial</option>
                        <option value="15 days">15 days</option>
                        <option value="3 months">3 months</option>
                        <option value="6 months">6 months</option>
                        <option value="9 months">9 months</option>
                        <option value="1 year">1 year</option>
                        <option value="Custom Date">Custom Date</option>
                      </select>
                      {newBusiness.trialPeriod === 'Custom Date' && (
                        <input 
                          type="date"
                          className="w-full mt-2 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={newBusiness.trialEndDate}
                          onChange={e => setNewBusiness({...newBusiness, trialEndDate: e.target.value})}
                        />
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={newBusiness.expiryDateType}
                        onChange={e => {
                          const type = e.target.value;
                          let newDate = newBusiness.expiryDate;
                          if (type !== 'Custom Date') {
                            const d = new Date();
                            if (type === '3 months') d.setMonth(d.getMonth() + 3);
                            else if (type === '6 months') d.setMonth(d.getMonth() + 6);
                            else if (type === '9 months') d.setMonth(d.getMonth() + 9);
                            else if (type === '1 year') d.setFullYear(d.getFullYear() + 1);
                            newDate = d.toISOString().split('T')[0];
                          }
                          setNewBusiness({...newBusiness, expiryDateType: type, expiryDate: newDate});
                        }}
                      >
                        <option value="Custom Date">Custom Date</option>
                        <option value="3 months">3 months</option>
                        <option value="6 months">6 months</option>
                        <option value="9 months">9 months</option>
                        <option value="1 year">1 year</option>
                      </select>
                      {newBusiness.expiryDateType === 'Custom Date' && (
                        <input 
                          type="date"
                          className="w-full mt-2 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={newBusiness.expiryDate}
                          onChange={e => setNewBusiness({...newBusiness, expiryDate: e.target.value})}
                        />
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={newBusiness.businessType}
                        onChange={e => setNewBusiness({...newBusiness, businessType: e.target.value})}
                      >
                        <option value="Free">Free</option>
                        <option value="Contact">Contact</option>
                        <option value="Pro Contact">Pro Contact</option>
                        <option value="Gold">Gold</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select 
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={newBusiness.status}
                        onChange={e => setNewBusiness({...newBusiness, status: e.target.value})}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  <h4 className="text-lg font-semibold text-gray-800 border-b pb-1 pt-2">Contact & Location</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                          type="text" required
                          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={newBusiness.phone}
                          onChange={e => setNewBusiness({...newBusiness, phone: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                          type="email" required
                          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={newBusiness.email}
                          onChange={e => setNewBusiness({...newBusiness, email: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-medium text-gray-700">Live Location</label>
                        <button 
                          type="button" 
                          onClick={handleCaptureLocationAdd}
                          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          <Navigation className="w-3 h-3" />
                          Capture
                        </button>
                      </div>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                        <input 
                          type="text" required
                          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          value={newBusiness.location}
                          onChange={e => setNewBusiness({...newBusiness, location: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column - Media & Images & Details Page */}
                <div className="space-y-4">
                  {(newBusiness.businessType === 'Pro Contact' || newBusiness.businessType === 'Gold') && (
                    <>
                      <h4 className="text-lg font-semibold text-gray-800 border-b pb-1">Details Page Information</h4>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Details Page Image URL or Upload</label>
                        <div className="flex gap-2 mb-2">
                          <div className="relative flex-grow">
                            <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input 
                              type="text"
                              placeholder="https://..."
                              className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                              value={newBusiness.detailsImage}
                              onChange={e => setNewBusiness({...newBusiness, detailsImage: e.target.value})}
                            />
                          </div>
                          <label className="cursor-pointer flex items-center justify-center px-3 py-1.5 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors">
                            <Upload className="w-4 h-4 text-gray-600" />
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => handleImageUploadAdd(e, 'detailsImage')}
                            />
                          </label>
                        </div>
                        {/* Details Image Preview */}
                        <div className="w-full h-32 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative">
                          {newBusiness.detailsImage ? (
                            <img src={newBusiness.detailsImage || 'https://picsum.photos/seed/business/400/300'} alt="Details Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://picsum.photos/seed/business/400/300')} />
                          ) : (
                            <div className="flex items-center justify-center h-full text-gray-400 text-sm">No details image</div>
                          )}
                          <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">Details Image Preview</div>
                        </div>
                      </div>
                    </>
                  )}

                  {(newBusiness.businessType === 'Pro Contact' || newBusiness.businessType === 'Gold') && (
                    <>
                      <h4 className="text-lg font-semibold text-gray-800 border-b pb-1">Media & Images</h4>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Banner Image URL or Upload</label>
                        <div className="flex gap-2 mb-2">
                          <div className="relative flex-grow">
                            <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input 
                              type="text"
                              placeholder="https://..."
                              className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                              value={newBusiness.banner}
                              onChange={e => setNewBusiness({...newBusiness, banner: e.target.value})}
                            />
                          </div>
                          <label className="cursor-pointer flex items-center justify-center px-3 py-1.5 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors">
                            <Upload className="w-4 h-4 text-gray-600" />
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => handleImageUploadAdd(e, 'banner')}
                            />
                          </label>
                        </div>
                        {/* Banner Preview */}
                        <div className="w-full h-24 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative">
                          {newBusiness.banner ? (
                            <img src={newBusiness.banner || 'https://picsum.photos/seed/business/800/200'} alt="Banner Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://picsum.photos/seed/business/800/200')} />
                          ) : (
                            <div className="flex items-center justify-center h-full text-gray-400 text-sm">No banner image</div>
                          )}
                          <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">Banner Preview</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
                <button 
                  type="button" 
                  onClick={() => setShowAddBusinessModal(false)}
                  className="px-4 py-2 text-sm text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-sm bg-green-600 font-medium text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {isSaving ? 'Saving...' : 'Add Business'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
