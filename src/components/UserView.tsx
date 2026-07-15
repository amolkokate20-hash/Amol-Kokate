import React, { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { MapPin, Search, Store, Tag, Star, UserCircle, LogOut, Car } from 'lucide-react';

import { initialCities } from '../migrate';

export function UserView({ user: propUser }: { user?: any }) {
  const [selectedCity, setSelectedCity] = useState(() => localStorage.getItem('selectedCity') || '');
  const [recentCities, setRecentCities] = useState<string[]>(() => JSON.parse(localStorage.getItem('recentCities') || '[]'));
  const [cities, setCities] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState<any>(propUser || null);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('selectedCity', selectedCity);
    if (selectedCity) {
      setRecentCities(prev => {
        const updated = [selectedCity, ...prev.filter(c => c !== selectedCity)].slice(0, 5);
        localStorage.setItem('recentCities', JSON.stringify(updated));
        return updated;
      });
    }
  }, [selectedCity]);

  const displayCities = cities.length > 0 ? cities : initialCities;

  const handleLogin = async () => {
    try {
      setLoginError(null);
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error("Login error:", error);
      setLoginError(error.message || "Failed to sign in with Google.");
    }
  };

  useEffect(() => {
    setUser(propUser || null);
  }, [propUser]);

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((user) => {
      setUser(user);
    });

    const unsubCities = onSnapshot(collection(db, 'cities'), (snapshot) => {
      const citiesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCities(citiesData);
      if (citiesData.length > 0 && !selectedCity) {
        setSelectedCity(citiesData[0].id);
      } else if (citiesData.length === 0 && !selectedCity && initialCities.length > 0) {
        setSelectedCity(initialCities[0].id);
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'cities'));
    const unsubBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
      setBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'banners'));
    const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'categories'));
    const unsubBusinesses = onSnapshot(collection(db, 'businesses'), (snapshot) => {
      setBusinesses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'businesses'));

    return () => {
      unsubAuth();
      unsubCities();
      unsubBanners();
      unsubCategories();
      unsubBusinesses();
    };
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, use reverse geocoding here to map coords to a city
          console.log("Location detected:", position.coords.latitude, position.coords.longitude);
        },
        (error) => console.error("Geolocation error:", error)
      );
    }
  }, []);

  const selectedCityName = displayCities.find(c => c.id === selectedCity)?.name || 'Select City';
  const cityBanners = banners.filter(b => b.cityId === selectedCity);
  const cityBusinesses = businesses.filter(b => 
    b.cityId === selectedCity && 
    b.status === 'Approved' && 
    (
      (b.name?.toLowerCase() || '').includes(searchTerm?.toLowerCase() || '') || 
      (b.category?.toLowerCase() || '').includes(searchTerm?.toLowerCase() || '')
    )
  );
  const popularCities = displayCities.slice(0, 4);
  const recentCityObjects = recentCities.map(id => displayCities.find(c => c.id === id)).filter(Boolean);

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-[800px] border-x border-gray-200 shadow-xl relative overflow-hidden flex flex-col">
      {/* App Header */}
      <div className="bg-white px-4 py-4 shadow-sm z-10 sticky top-0 border-b border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">My Rewards</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-gray-700 bg-gray-50 px-4 py-2 rounded-full text-sm font-semibold border border-gray-100 shadow-sm cursor-pointer hover:border-blue-200 transition-colors">
              <MapPin className="w-4 h-4 text-blue-600" />
              <select 
                value={selectedCity} 
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-transparent border-none outline-none cursor-pointer appearance-none pr-2 font-medium"
              >
                <option value="" disabled>Select City</option>
                {displayCities.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}
              </select>
            </div>
            {user ? (
              <button 
                onClick={() => signOut(auth)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            ) : (
              <button 
                onClick={handleLogin}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                title="Login"
              >
                <UserCircle className="w-7 h-7" />
              </button>
            )}
          </div>
        </div>
        
        {/* Popular & Recent Cities */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
          {popularCities.map(city => (
            <button key={city.id} onClick={() => setSelectedCity(city.id)} className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${selectedCity === city.id ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {city.name}
            </button>
          ))}
          {recentCityObjects.map(city => (
            <button key={city.id} onClick={() => setSelectedCity(city.id)} className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${selectedCity === city.id ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {city.name}
            </button>
          ))}
        </div>

        {loginError && (
          <div className="mt-3 p-2 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs">
            {loginError}
          </div>
        )}

        <div className="relative mt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search shops, categories..." 
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Ticker */}
      <div className="bg-blue-600 text-white py-1.5 text-xs font-medium overflow-hidden flex-shrink-0">
        <div className="animate-ticker whitespace-nowrap">
          Welcome to My Rewards! Check out the latest offers in {selectedCityName}. | New shops added daily! | Special discount for {selectedCityName} residents!
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        {/* Banners */}
        {cityBanners.length > 0 && (
          <div className="p-4">
            <div className="flex overflow-x-auto gap-4 pb-2 snap-x hide-scrollbar">
              {cityBanners.map(banner => (
                <div key={banner.id} className="w-[85vw] max-w-[360px] aspect-[21/9] rounded-2xl overflow-hidden snap-center relative shadow-md flex-shrink-0">
                  <img src={banner.image || 'https://picsum.photos/seed/banner/800/400'} alt={banner.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4">
                    <h3 className="text-white font-bold text-lg leading-tight">{banner.title}</h3>
                    {banner.subtitle && <p className="text-white/90 text-sm">{banner.subtitle}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Location-based Ad Placeholder */}
        <div className="px-4 py-2">
          <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-4 text-white shadow-md">
            <h3 className="font-bold text-sm">Special Offer for {selectedCityName}</h3>
            <p className="text-xs opacity-90 mb-2">Get 20% off at local shops!</p>
            <button className="bg-white text-indigo-600 text-xs font-bold px-3 py-1.5 rounded-lg">View Offer</button>
          </div>
        </div>

        {/* Categories */}
        <div className="px-4 py-2">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-gray-800">Categories</h2>
            <button className="text-sm text-blue-600 font-medium">See All</button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {categories.slice(0, 8).map(cat => (
              <div key={cat.id} className="flex flex-col items-center gap-2 cursor-pointer">
                <div className="w-14 h-14 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-colors">
                  <Store className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-gray-700 text-center line-clamp-1">{cat.label || cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Businesses */}
        <div className="p-4">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Popular in {selectedCityName}</h2>
          <div className="space-y-4">
            {cityBusinesses.length > 0 ? (
              cityBusinesses.map(shop => (
                <div key={shop.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow">
                  <div className="h-32 relative">
                    <img src={shop.banner || shop.detailsImage || 'https://picsum.photos/seed/shop/600/300'} alt={shop.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 text-xs font-bold text-gray-800">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      4.8
                    </div>
                    {shop.businessType !== 'Free' && (
                      <div className="absolute top-2 left-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2 py-1 rounded-lg text-xs font-bold shadow-sm">
                        {shop.businessType}
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-gray-900 text-lg leading-tight">{shop.name}</h3>
                    </div>
                    <p className="text-sm text-gray-500 mb-2 line-clamp-1">{shop.description}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                        <Tag className="w-3 h-3" />
                        {shop.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {shop.location.split(',')[0]}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 border-dashed">
                <Store className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">No shops found in this city yet.</p>
                <p className="text-sm text-gray-400 mt-1">Try selecting a different city.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center absolute bottom-0 w-full z-10">
        <button className="flex flex-col items-center gap-1 text-blue-600">
          <Store className="w-6 h-6" />
          <span className="text-[10px] font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600">
          <Tag className="w-6 h-6" />
          <span className="text-[10px] font-medium">Offers</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600">
          <Star className="w-6 h-6" />
          <span className="text-[10px] font-medium">Rewards</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600">
          <Car className="w-6 h-6" />
          <span className="text-[10px] font-medium">Book Ride</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600">
          <Car className="w-6 h-6" />
          <span className="text-[10px] font-medium">Driver</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600">
          <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white shadow-sm overflow-hidden">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" />
          </div>
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </div>
    </div>
  );
}
