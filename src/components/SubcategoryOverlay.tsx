import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  Home, 
  CheckCircle2, 
  Star, 
  Search, 
  MapPin, 
  Users,
  Phone,
  MessageCircle,
  Share2
} from 'lucide-react';

interface SubcategoryOverlayProps {
  selectedSubcategory: string | null;
  setSelectedSubcategory: (val: string | null) => void;
  setSelectedCategory: (val: any) => void;
  t: any;
  filterVerified: boolean;
  setFilterVerified: (val: boolean) => void;
  sortByRating: boolean;
  setSortByRating: (val: boolean) => void;
  displayServices: any[];
  handleServiceClick: (service: any) => void;
  toggleFavorite: (e: any, id: string) => void;
  setToast: (toast: any) => void;
  handleViewStatus: (service: any, update: any) => void;
  setSelectedService: (service: any) => void;
  setShowWhatsAppChannel: (show: boolean) => void;
}

export default function SubcategoryOverlay({
  selectedSubcategory,
  setSelectedSubcategory,
  setSelectedCategory,
  t,
  filterVerified,
  setFilterVerified,
  sortByRating,
  setSortByRating,
  displayServices,
  handleServiceClick,
  toggleFavorite,
  setToast,
  handleViewStatus,
  setSelectedService,
  setShowWhatsAppChannel
}: SubcategoryOverlayProps) {
  const [currentBanner, setCurrentBanner] = useState(0);

  const topRatedBusinesses = displayServices
    .filter(s => s.rating >= 4.0)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  const safeCurrentBanner = topRatedBusinesses.length > 0 ? currentBanner % topRatedBusinesses.length : 0;

  useEffect(() => {
    setCurrentBanner(0);
  }, [selectedSubcategory]);

  useEffect(() => {
    if (topRatedBusinesses.length > 1) {
      const timer = setInterval(() => {
        setCurrentBanner(prev => (prev + 1) % topRatedBusinesses.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [topRatedBusinesses.length]);

  return (
    <AnimatePresence>
      {selectedSubcategory && (
        <motion.div
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-0 z-[110] bg-gray-50 flex flex-col max-w-md mx-auto"
        >
          <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedSubcategory(null)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div>
                <h2 className="text-xl font-bold truncate max-w-[200px]">{selectedSubcategory}</h2>
                <p className="text-xs opacity-80">{t.available}</p>
              </div>
            </div>
            <button 
              onClick={() => {
                setSelectedSubcategory(null);
                setSelectedCategory(null);
              }}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
            >
              <Home className="w-5 h-5" />
              <span className="text-xs font-bold">Home</span>
            </button>
          </div>

          <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center gap-3">
            <button
              onClick={() => setFilterVerified(!filterVerified)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                filterVerified 
                  ? 'bg-blue-50 text-blue-700 border-blue-200' 
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${filterVerified ? 'text-blue-500' : 'text-gray-400'}`} />
              Verified
            </button>
            <button
              onClick={() => setSortByRating(!sortByRating)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                sortByRating 
                  ? 'bg-yellow-50 text-yellow-700 border-yellow-200' 
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${sortByRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`} />
              Top Rated
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {topRatedBusinesses.length > 0 && (
              <div className="relative w-full aspect-[21/9] bg-gray-200 overflow-hidden rounded-2xl shadow-sm transition-colors mb-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={safeCurrentBanner}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 cursor-pointer"
                    onClick={() => handleServiceClick(topRatedBusinesses[safeCurrentBanner])}
                  >
                    <img 
                      src={topRatedBusinesses[safeCurrentBanner]?.banner || topRatedBusinesses[safeCurrentBanner]?.detailsImage || `https://picsum.photos/seed/${topRatedBusinesses[safeCurrentBanner]?.id}/800/400`} 
                      alt={topRatedBusinesses[safeCurrentBanner]?.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-lg font-bold line-clamp-1">{topRatedBusinesses[safeCurrentBanner]?.name}</h2>
                        <div className="bg-yellow-400 text-yellow-900 text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-current" /> {topRatedBusinesses[safeCurrentBanner]?.rating}
                        </div>
                      </div>
                      <p className="text-xs opacity-90 line-clamp-1">{topRatedBusinesses[safeCurrentBanner]?.description}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
                
                {/* Pagination Dots */}
                {topRatedBusinesses.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                    {topRatedBusinesses.map((_, idx) => (
                      <div 
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === safeCurrentBanner ? 'bg-white' : 'bg-white/50'}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {displayServices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Search className="w-12 h-12 mb-2 opacity-20" />
                <p className="text-sm">No services found matching your filters</p>
              </div>
            ) : (
              displayServices.map((service, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ delay: idx * 0.1 }}
                  key={service.id}
                  onClick={() => handleServiceClick(service)}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer transition-all"
                >
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        {/* Profile Picture with Status Ring */}
                        <div 
                          className={`w-12 h-12 rounded-full p-0.5 relative flex-shrink-0 ${
                            service.statusUpdates?.length > 0 
                              ? 'border-2 border-[#25D366] cursor-pointer' 
                              : 'bg-gray-100'
                          }`}
                          onClick={(e) => {
                            if (service.isPro) {
                              e.stopPropagation();
                              toggleFavorite(e, service.id);
                              setToast({ message: 'This contact card or business is added in favorite', amount: 0 });
                              setTimeout(() => setToast(null), 3000);
                            } else if (service.statusUpdates?.length > 0) {
                              e.stopPropagation();
                              handleViewStatus(service, service.statusUpdates[0]);
                            }
                          }}
                        >
                          <div className="w-full h-full rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                            <img src={`https://picsum.photos/seed/${service.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          {service.statusUpdates?.length > 0 && (
                            <div className="absolute -bottom-1 -right-1 bg-[#25D366] text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold border-2 border-white">
                              {service.statusUpdates.length}
                            </div>
                          )}
                        </div>

                        <div>
                          <h3 className="font-bold text-gray-900 text-lg flex items-center gap-1">
                            {service.isPro ? (
                              <span 
                                className="hover:underline cursor-pointer text-[#25D366]"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedService(service);
                                  setShowWhatsAppChannel(true);
                                }}
                              >
                                {service.name}
                              </span>
                            ) : (
                              service.name
                            )}
                            {service.statusUpdates?.length > 0 && (
                              <span className="bg-[#D32F2F] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                {service.statusUpdates.length}
                              </span>
                            )}
                          </h3>
                          <p className="text-[10px] text-gray-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {service.address}
                          </p>
                          <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                            <Users className="w-3 h-3" />
                            {service.followers?.length || 0} {t.followers}
                          </p>
                        </div>
                      </div>
                      <div className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold">
                        ★ {service.rating}
                      </div>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-50">
                      <a 
                        href={`tel:${service.phone || service.mobile}`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {t.call}
                      </a>
                      <a 
                        href={`https://wa.me/${(service.whatsapp || service.phone || '').replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {t.whatsapp}
                      </a>
                      <a 
                        href={service.location}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-orange-50 text-orange-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        {t.map}
                      </a>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (navigator.share) {
                            navigator.share({
                              title: service.name,
                              text: `Check out ${service.name} on Prime!`,
                              url: window.location.href
                            });
                          }
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        {t.share}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
