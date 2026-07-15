import React, { useState, useEffect } from "react";
import { 
  ChevronLeft, 
  Home, 
  CheckCircle2, 
  UserCheck, 
  UserPlus, 
  ChevronRight, 
  MapPin, 
  Calendar, 
  Clock, 
  Ticket, 
  Phone, 
  MessageCircle, 
  Users, 
  GraduationCap, 
  Coins, 
  Bed, 
  ShoppingBag, 
  Share2, 
  Plus, 
  Star, 
  MessageSquare,
  QrCode
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { QRCodeSVG } from 'qrcode.react';

interface ServiceDetailsOverlayProps {
  selectedService: any;
  setSelectedService: (service: any) => void;
  setSelectedSubcategory: (sub: any) => void;
  setSelectedCategory: (cat: any) => void;
  handleViewStatus: (service: any, status: any) => void;
  toggleFavorite: (e: any, id: string) => void;
  setToast: (toast: any) => void;
  setShowWhatsAppChannel: (show: boolean) => void;
  t: any;
  toggleFollow: (e: any, id: string) => void;
  followedBusinesses: string[];
  services: any[];
  setShowReviewForm: (show: boolean) => void;
  setCheckoutItem: (item: any) => void;
  setCheckoutType: (type: any) => void;
  setShowCheckoutModal: (show: boolean) => void;
  isPrime: boolean;
  reviewedServices: string[];
}

const ServiceDetailsOverlay: React.FC<ServiceDetailsOverlayProps> = ({
  selectedService,
  setSelectedService,
  setSelectedSubcategory,
  setSelectedCategory,
  handleViewStatus,
  toggleFavorite,
  setToast,
  setShowWhatsAppChannel,
  t,
  toggleFollow,
  followedBusinesses,
  services,
  setShowReviewForm,
  setCheckoutItem,
  setCheckoutType,
  setShowCheckoutModal,
  isPrime,
  reviewedServices,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showQRCode, setShowQRCode] = useState(false);

  useEffect(() => {
    let interval: any;
    if (selectedService) {
      setCurrentImageIndex(0);
      if (selectedService.images && selectedService.images.length > 1) {
        interval = setInterval(() => {
          setCurrentImageIndex(prev => (prev === selectedService.images.length - 1 ? 0 : prev + 1));
        }, 3000);
      }
    }
    return () => clearInterval(interval);
  }, [selectedService]);

  return (
    <AnimatePresence>
      {selectedService && (
        <motion.div
          initial={{ opacity: 0, y: '100%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '100%' }}
          className="fixed inset-0 z-[150] bg-white flex flex-col max-w-md mx-auto"
        >
          <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedService(null)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold truncate">{selectedService.name}</h2>
            </div>
            <button 
              onClick={() => {
                setSelectedService(null);
                setSelectedSubcategory(null);
                setSelectedCategory(null);
              }}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
            >
              <Home className="w-5 h-5" />
              <span className="text-xs font-bold">Home</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  {/* Profile Picture with Status Ring */}
                  <div 
                    className={`w-16 h-16 rounded-full p-0.5 relative flex-shrink-0 ${
                      selectedService.statusUpdates?.length > 0 
                        ? 'border-2 border-[#25D366] cursor-pointer' 
                        : 'bg-gray-100'
                    }`}
                    onClick={(e) => {
                      if (selectedService.statusUpdates?.length > 0) {
                        handleViewStatus(selectedService, selectedService.statusUpdates[0]);
                      } else if (selectedService.isPro) {
                        toggleFavorite(e, selectedService.id);
                        setToast({ message: 'This contact card or business is added in favorite', amount: 0 });
                        setTimeout(() => setToast(null), 3000);
                      }
                    }}
                  >
                    <div className="w-full h-full rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                      <img src={`https://picsum.photos/seed/${selectedService.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    {selectedService.statusUpdates?.length > 0 && (
                      <div className="absolute -bottom-1 -right-1 bg-[#25D366] text-white text-xs w-6 h-6 flex items-center justify-center rounded-full font-bold border-2 border-white">
                        {selectedService.statusUpdates.length}
                      </div>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2 tracking-tight">
                      {selectedService.isPro ? (
                        <span 
                          className="hover:underline cursor-pointer text-[#25D366]"
                          onClick={() => setShowWhatsAppChannel(true)}
                        >
                          {selectedService.name}
                        </span>
                      ) : (
                        selectedService.name
                      )}
                      {selectedService.isPro && (
                        <span className="bg-[#25D366] text-white text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                          PRO
                        </span>
                      )}
                      {selectedService.verified && <CheckCircle2 className="w-6 h-6 text-blue-500 fill-blue-50" />}
                    </h2>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded text-sm font-bold">
                        ★ {selectedService.rating}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Followers</span>
                        <span className="text-xs font-bold text-gray-700">{selectedService.followers?.length || 0}</span>
                      </div>
                      <div className="w-px h-4 bg-gray-200 mx-1" />
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Reviews</span>
                        <span className="text-xs font-bold text-gray-700">{selectedService.reviews?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={(e) => toggleFollow(e, selectedService.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg font-bold text-[10px] transition-all active:scale-95 shadow-sm whitespace-nowrap ${
                      followedBusinesses.includes(selectedService.id) 
                        ? 'bg-green-50 text-green-600 border border-green-100' 
                        : 'bg-[#D32F2F] text-white'
                    }`}
                  >
                    {followedBusinesses.includes(selectedService.id) ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        {t.following}
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        {t.follow}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Image Slider for Pro/Prime Businesses */}
              {selectedService.images && selectedService.images.length > 0 && (
                <div className="mb-8 relative group">
                  <div className="overflow-hidden rounded-2xl aspect-[16/9] relative">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentImageIndex}
                        src={selectedService.images[currentImageIndex]}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </AnimatePresence>
                    
                    {/* Navigation Arrows */}
                    {selectedService.images.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentImageIndex(prev => (prev === 0 ? selectedService.images.length - 1 : prev - 1))}
                          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => setCurrentImageIndex(prev => (prev === selectedService.images.length - 1 ? 0 : prev + 1))}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    {/* Dots Indicator */}
                    {selectedService.images.length > 1 && (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {selectedService.images.map((_: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentImageIndex(idx)}
                            className={`w-1.5 h-1.5 rounded-full transition-all ${
                              currentImageIndex === idx ? 'bg-white w-4' : 'bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3 text-gray-600">
                  <MapPin className="w-5 h-5 mt-0.5 text-[#D32F2F]" />
                  <p className="text-sm">{selectedService.address}</p>
                </div>
                {selectedService.type === 'event' ? (
                  <>
                    <div className="flex items-center gap-3 text-gray-600">
                      <Calendar className="w-5 h-5 text-[#D32F2F]" />
                      <p className="text-sm font-medium">{selectedService.date}</p>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <Clock className="w-5 h-5 text-[#D32F2F]" />
                      <p className="text-sm font-medium">{selectedService.time}</p>
                    </div>
                    {selectedService.businessId && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-2">Hosted By</p>
                        <div 
                          className="flex items-center gap-3 cursor-pointer group"
                          onClick={() => {
                            const host = services.find(s => s.id === selectedService.businessId);
                            if (host) setSelectedService(host);
                          }}
                        >
                          <div className="w-10 h-10 rounded-full bg-[#D32F2F] flex items-center justify-center text-white font-bold shadow-sm group-hover:scale-105 transition-transform">
                            {services.find(s => s.id === selectedService.businessId)?.name[0]}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900 group-hover:text-[#D32F2F] transition-colors">
                              {services.find(s => s.id === selectedService.businessId)?.name}
                            </p>
                            <p className="text-[10px] text-gray-500 flex items-center gap-1">
                              View Profile <ChevronRight className="w-3 h-3" />
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-3 text-gray-600">
                    <Clock className="w-5 h-5 text-[#D32F2F]" />
                    <p className="text-sm">{selectedService.hours}</p>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="flex items-center gap-2 mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <a 
                    href={`tel:${selectedService.phone || selectedService.mobile}`}
                    className="flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-xl bg-blue-50 text-blue-600 active:scale-95 transition-transform"
                  >
                    <Phone className="w-4 h-4" />
                    <span className="text-[10px] font-bold">{t.call}</span>
                  </a>
                  <a 
                    href={`https://wa.me/${(selectedService.whatsapp || selectedService.phone || '').replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-xl bg-green-50 text-green-600 active:scale-95 transition-transform"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-[10px] font-bold">{t.whatsapp}</span>
                  </a>
                  <a 
                    href={selectedService.location}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-xl bg-orange-50 text-orange-600 active:scale-95 transition-transform"
                  >
                    <MapPin className="w-4 h-4" />
                    <span className="text-[10px] font-bold">{t.map}</span>
                  </a>
                  <button 
                    onClick={() => setShowQRCode(true)}
                    className="flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-xl bg-indigo-50 text-indigo-600 active:scale-95 transition-transform"
                  >
                    <QrCode className="w-4 h-4" />
                    <span className="text-[10px] font-bold">QR Code</span>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mb-8">
                {selectedService.type === 'event' && selectedService.ticketUrl && (
                  <a 
                    href={selectedService.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-[#D32F2F] text-white py-3.5 px-4 rounded-xl font-bold shadow-md hover:bg-[#B71C1C] transition-all active:scale-95"
                  >
                    <Ticket className="w-5 h-5" />
                    {t.getTickets}
                  </a>
                )}
              </div>

              {/* Status Updates Section */}
              {selectedService.type === 'business' && (
                <div className="mb-8 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-2 mb-3 text-blue-700">
                    <Users className="w-5 h-5" />
                    <h3 className="font-bold">{t.latestUpdate}</h3>
                  </div>
                  {selectedService.statusUpdates && selectedService.statusUpdates.length > 0 ? (
                    <div className="space-y-3">
                      <p className="text-sm text-gray-800 leading-relaxed font-medium">
                        {selectedService.statusUpdates[0].content}
                      </p>
                      <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">
                        {selectedService.statusUpdates[0].date}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">{t.noUpdates}</p>
                  )}
                </div>
              )}

              {/* Courses Section for Education Category */}
              {selectedService.categoryId === 'education' && selectedService.courses && selectedService.courses.length > 0 && (
                <div className="mb-8 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 text-indigo-700">
                    <GraduationCap className="w-5 h-5" />
                    <h3 className="font-bold text-lg">Courses Offered</h3>
                  </div>
                  <div className="space-y-3">
                    {selectedService.courses.map((course: any, idx: number) => (
                      <div key={idx} className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50">
                        <h4 className="font-bold text-gray-900 mb-1">{course.name}</h4>
                        <div className="flex items-center gap-4 text-xs text-gray-600">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {course.duration}
                          </span>
                          <span className="flex items-center gap-1">
                            <Coins className="w-3.5 h-3.5" /> {course.fee}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rooms Section for Hotels */}
              {selectedService.categoryId === 'hotels' && selectedService.rooms && selectedService.rooms.length > 0 && (
                <div className="mb-8 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 text-blue-700">
                    <Bed className="w-5 h-5" />
                    <h3 className="font-bold text-lg">Available Rooms</h3>
                  </div>
                  <div className="space-y-4">
                    {selectedService.rooms.map((room: any) => (
                      <div key={room.id} className="group overflow-hidden bg-gray-50 rounded-2xl border border-gray-100 transition-all hover:shadow-md">
                        <div className="aspect-[16/9] overflow-hidden">
                          <img src={room.image} alt={room.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" referrerPolicy="no-referrer" />
                        </div>
                        <div className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-gray-900">{room.name}</h4>
                            <span className="text-blue-600 font-bold">₹{room.price}/night</span>
                          </div>
                          <p className="text-xs text-gray-500 mb-4 line-clamp-2">{room.description}</p>
                          <button 
                            onClick={() => {
                              setCheckoutItem(room);
                              setCheckoutType('room');
                              setShowCheckoutModal(true);
                            }}
                            className="w-full py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl active:scale-95 transition-transform shadow-sm"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Products Section for Shopping */}
              {selectedService.categoryId === 'shopping' && selectedService.products && selectedService.products.length > 0 && (
                <div className="mb-8 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 text-orange-700">
                    <ShoppingBag className="w-5 h-5" />
                    <h3 className="font-bold text-lg">Featured Products</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {selectedService.products.map((product: any) => (
                      <div key={product.id} className="flex gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-100 transition-all hover:shadow-md">
                        <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div>
                            <h4 className="font-bold text-gray-900 text-sm mb-1">{product.name}</h4>
                            <p className="text-[10px] text-gray-500 line-clamp-2 mb-2">{product.description}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-orange-600 font-bold text-sm">₹{product.price.toLocaleString()}</span>
                            <button 
                              onClick={() => {
                                setCheckoutItem(product);
                                setCheckoutType('product');
                                setShowCheckoutModal(true);
                              }}
                              className="px-4 py-1.5 bg-orange-600 text-white text-xs font-bold rounded-lg active:scale-95 transition-transform shadow-sm"
                            >
                              Buy Now
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}


              {/* Reviews Section */}
              <div className="border-t border-gray-100 pt-8 mb-24">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">{t.reviews}</h3>
                  <button 
                    onClick={() => setShowReviewForm(true)}
                    className="text-sm font-bold text-[#D32F2F] flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    {t.addReview}
                  </button>
                </div>

                <div className="space-y-6">
                  {selectedService.reviews && selectedService.reviews.length > 0 ? (
                    selectedService.reviews.map((review: any) => (
                      <div key={review.id} className="bg-gray-50 p-4 rounded-2xl">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-bold text-gray-800 text-sm">{review.user}</p>
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                              ))}
                            </div>
                          </div>
                          <span className="text-[10px] text-gray-400">{review.date}</span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">{review.comment}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">{t.noReviews}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Fixed Bottom Action Buttons */}
          {selectedService.type === 'event' && selectedService.ticketUrl && (
            <div className="bg-white border-t border-gray-100 p-4 pb-8 safe-area-bottom">
              <div className="max-w-md mx-auto">
                <a 
                  href={selectedService.ticketUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#D32F2F] text-white active:scale-95 transition-transform shadow-md"
                >
                  <Ticket className="w-5 h-5" />
                  <span className="text-sm font-bold">{t.getTickets}</span>
                </a>
              </div>
            </div>
          )}

          {showQRCode && (
            <div className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-2xl flex flex-col items-center gap-4">
                <h3 className="font-bold text-lg">Follow {selectedService.name}</h3>
                <QRCodeSVG value={window.location.href} size={200} />
                <p className="text-sm text-gray-500 text-center">Scan to open {selectedService.name} profile</p>
                <button onClick={() => setShowQRCode(false)} className="px-4 py-2 bg-gray-200 rounded-xl">Close</button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ServiceDetailsOverlay;
