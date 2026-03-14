/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Component } from 'react';
import { auth, db } from './firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, collection, addDoc, serverTimestamp, query, where, orderBy, getDocFromServer } from 'firebase/firestore';
import { 
  Menu, 
  MapPin, 
  Languages, 
  Siren, 
  HeartPulse, 
  Stethoscope, 
  GraduationCap, 
  Utensils, 
  Hotel, 
  Store, 
  ShoppingBag, 
  Heart, 
  Wrench, 
  Key, 
  Factory, 
  User,
  LogOut,
  HardHat, 
  Briefcase, 
  Truck, 
  Landmark, 
  Vote,
  Home,
  Search,
  Plus,
  Tag,
  Layers,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Phone,
  MessageCircle,
  Share2,
  Clock,
  Calendar,
  Ticket,
  Music,
  Trophy,
  Coffee,
  CreditCard,
  Mic2,
  Bell,
  Settings,
  Info,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Info as InfoIcon,
  Globe,
  Building2,
  Star,
  MessageSquare,
  UserPlus,
  UserCheck,
  Play,
  Crown,
  Wallet,
  Gift,
  Coins,
  X,
  Users,
  CheckSquare,
  ListTodo,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AdminPanel from './components/AdminPanel';
import * as LucideIcons from 'lucide-react';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const languages = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'mr', label: 'Marathi', native: 'मराठी' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

const cities = [
  { id: 'pcmc', name: 'Pimpri Chinchwad', region: 'Pune' },
  { id: 'pune', name: 'Pune City', region: 'Pune' },
  { id: 'mumbai', name: 'Mumbai', region: 'Mumbai' },
  { id: 'nagpur', name: 'Nagpur', region: 'Nagpur' },
  { id: 'nashik', name: 'Nashik', region: 'Nashik' },
  { id: 'aurangabad', name: 'Aurangabad', region: 'Aurangabad' },
  { id: 'solapur', name: 'Solapur', region: 'Solapur' },
  { id: 'kolhapur', name: 'Kolhapur', region: 'Kolhapur' },
];

const translations: Record<string, any> = {
  en: {
    appName: 'City Dost',
    tagline: 'Your Local Companion',
    searchPlaceholder: 'Search services, shops, doctors...',
    home: 'Home',
    favorites: 'Favorites',
    notifications: 'Notifications',
    preferences: 'Preferences',
    about: 'About City Dost',
    settings: 'Notification Settings',
    support: 'Contact Support',
    privacy: 'Privacy Policy',
    changeCity: 'Change City',
    changeLang: 'Change Language',
    postStatus: 'Post Status/Offer',
    markRead: 'Mark all read',
    save: 'Save Preferences',
    noFavs: 'No favorites added yet.',
    browse: 'Browse Services',
    selectSub: 'Select a subcategory',
    available: 'Available Services',
    back: 'Back to Home',
    emergency: 'Emergency',
    health: 'Health',
    doctors: 'Doctors',
    education: 'Education',
    food: 'Food Zone',
    hotels: 'Hotels',
    shops: 'Shops',
    showroom: 'Showroom',
    marriage: 'Marriage',
    services: 'Services',
    rent: 'Rent',
    companies: 'Companies',
    consultants: 'Consultants',
    construction: 'Construction',
    job: 'Job',
    transports: 'Transports',
    gov: 'Govt/Bank',
    events: 'Events',
    vote: 'Vote',
    general: 'General Updates',
    emergencyDesc: 'Critical updates and safety warnings',
    eventsDesc: 'Concerts, festivals, and workshops',
    generalDesc: 'Service maintenance and news',
    version: 'Version',
    build: 'Build',
    ticker: 'Latest Updates: New health centers opened in Pimpri Chinchwad. Stay safe and follow local guidelines.',
    getTickets: 'Get Tickets / RSVP',
    call: 'Call',
    whatsapp: 'WhatsApp',
    map: 'Map',
    share: 'Share',
    reviews: 'Reviews',
    addReview: 'Add Review',
    rating: 'Rating',
    comment: 'Comment',
    submit: 'Submit',
    cancel: 'Cancel',
    writeReview: 'Write your review here...',
    noReviews: 'No reviews yet. Be the first to review!',
    follow: 'Follow',
    following: 'Following',
    unfollow: 'Unfollow',
    statusUpdates: 'Status Updates',
    latestUpdate: 'Latest Update',
    noUpdates: 'No recent updates from this business.',
    followedBusinesses: 'Followed Businesses',
    reply: 'Reply',
    followers: 'Followers',
    status: 'Status',
    updates: 'Updates',
    prime: 'City Dost Prime',
    upgradePrime: 'Upgrade to Prime',
    wallet: 'Wallet',
    referEarn: 'Refer & Earn',
    balance: 'Balance',
    payPrime: 'Pay ₹499 & Upgrade',
    primeBenefits: 'Prime Benefits',
    earnViews: 'Earn ₹1 per status view',
    earnOffers: 'Earn ₹2 per offer view',
    earnReviews: 'Earn ₹5 per review',
    earnRefer: 'Earn ₹50 per referral',
    earnedMsg: 'Earned',
  },
  mr: {
    appName: 'सिटी दोस्त',
    tagline: 'तुमचा स्थानिक सोबती',
    searchPlaceholder: 'सेवा, दुकाने, डॉक्टर शोधा...',
    home: 'मुख्यपृष्ठ',
    favorites: 'आवडते',
    notifications: 'सूचना',
    preferences: 'पसंती',
    about: 'सिटी दोस्त बद्दल',
    settings: 'सूचना सेटिंग्ज',
    support: 'संपर्क साधा',
    privacy: 'गोपनीयता धोरण',
    changeCity: 'शहर बदला',
    changeLang: 'भाषा बदला',
    postStatus: 'स्टेटस/ऑफर पोस्ट करा',
    markRead: 'सर्व वाचलेले म्हणून चिन्हांकित करा',
    save: 'पसंती जतन करा',
    noFavs: 'अद्याप कोणतेही आवडते जोडलेले नाहीत.',
    browse: 'सेवा पहा',
    selectSub: 'उपवर्ग निवडा',
    available: 'उपलब्ध सेवा',
    back: 'मुख्यपृष्ठावर परत',
    emergency: 'आणीबाणी',
    health: 'आरोग्य',
    doctors: 'डॉक्टर',
    education: 'शिक्षण',
    food: 'खाद्य विभाग',
    hotels: 'हॉटेल्स',
    shops: 'दुकाने',
    showroom: 'शोरूम',
    marriage: 'लग्न',
    services: 'सेवा',
    rent: 'भाड्याने',
    companies: 'कंपन्या',
    consultants: 'सल्लागार',
    construction: 'बांधकाम',
    job: 'नोकरी',
    transports: 'वाहतूक',
    gov: 'शासकीय/बँक',
    events: 'कार्यक्रम',
    vote: 'मतदान',
    general: 'सामान्य अपडेट्स',
    emergencyDesc: 'गंभीर अपडेट्स आणि सुरक्षा इशारे',
    eventsDesc: 'मैफिली, उत्सव आणि कार्यशाळा',
    generalDesc: 'सेवा देखभाल आणि बातम्या',
    version: 'आवृत्ती',
    build: 'बिल्ड',
    ticker: 'ताज्या बातम्या: पिंपरी चिंचवडमध्ये नवीन आरोग्य केंद्रे सुरू झाली आहेत. सुरक्षित रहा आणि स्थानिक मार्गदर्शक तत्त्वांचे पालन करा.',
    getTickets: 'तिकीट मिळवा / RSVP',
    call: 'कॉल करा',
    whatsapp: 'व्हॉट्सॲप',
    map: 'नकाशा',
    share: 'शेअर करा',
    reviews: 'पुनरावलोकने',
    addReview: 'पुनरावलोकन जोडा',
    rating: 'रेटिंग',
    comment: 'प्रतिक्रिया',
    submit: 'सबमिट करा',
    cancel: 'रद्द करा',
    writeReview: 'तुमचे पुनरावलोकन येथे लिहा...',
    noReviews: 'अद्याप कोणतीही पुनरावलोकने नाहीत. पुनरावलोकन करणारे पहिले व्हा!',
    follow: 'फॉलो करा',
    following: 'फॉलो करत आहे',
    unfollow: 'अनफॉलो करा',
    statusUpdates: 'स्थिती अपडेट्स',
    latestUpdate: 'ताज्या अपडेट',
    noUpdates: 'या व्यवसायाकडून कोणतेही अलीकडील अपडेट नाहीत.',
    followedBusinesses: 'फॉलो केलेले व्यवसाय',
    reply: 'रिप्लाय',
    followers: 'फॉलोअर्स',
    status: 'स्थिती',
    updates: 'अपडेट्स',
    prime: 'सिटी दोस्त प्राईम',
    upgradePrime: 'प्राईम अपग्रेड करा',
    wallet: 'पाकीट',
    referEarn: 'संदर्भ द्या आणि कमवा',
    balance: 'शिल्लक',
    payPrime: '₹४९९ भरा आणि अपग्रेड करा',
    primeBenefits: 'प्राईम फायदे',
    earnViews: 'स्टेटस पाहण्यावर ₹१ कमवा',
    earnOffers: 'ऑफर पाहण्यावर ₹२ कमवा',
    earnReviews: 'पुनरावलोकन देण्यावर ₹५ कमवा',
    earnRefer: 'प्रत्येक संदर्भावर ₹५० कमवा',
    earnedMsg: 'कमावले',
  },
  hi: {
    appName: 'सिटी दोस्त',
    tagline: 'आपका स्थानीय साथी',
    searchPlaceholder: 'सेवाएं, दुकानें, डॉक्टर खोजें...',
    home: 'होम',
    favorites: 'पसंदीदा',
    notifications: 'सूचनाएं',
    preferences: 'प्राथमिकताएं',
    about: 'सिटी दोस्त के बारे में',
    settings: 'सूचना सेटिंग्स',
    support: 'सहायता के लिए संपर्क करें',
    privacy: 'गोपनीयता नीति',
    changeCity: 'शहर बदलें',
    changeLang: 'भाषा बदलें',
    postStatus: 'स्टेटस/ऑफर पोस्ट करें',
    markRead: 'सभी पढ़े हुए चिह्नित करें',
    save: 'प्राथमिकताएं सहेजें',
    noFavs: 'अभी तक कोई पसंदीदा नहीं जोड़ा गया।',
    browse: 'सेवाएं देखें',
    selectSub: 'उपश्रेणी चुनें',
    available: 'उपलब्ध सेवाएं',
    back: 'होम पर वापस जाएं',
    emergency: 'आपातकालीन',
    health: 'स्वास्थ्य',
    doctors: 'डॉक्टर',
    education: 'शिक्षा',
    food: 'खाद्य क्षेत्र',
    hotels: 'होटल',
    shops: 'दुकानें',
    showroom: 'शोरूम',
    marriage: 'शादी',
    services: 'सेवाएं',
    rent: 'किराया',
    companies: 'कंपनियां',
    consultants: 'सलाहकार',
    construction: 'निर्माण',
    job: 'नौकरी',
    transports: 'परिवहन',
    gov: 'सरकारी/बैंक',
    events: 'कार्यक्रम',
    vote: 'मतदान',
    general: 'सामान्य अपडेट',
    emergencyDesc: 'महत्वपूर्ण अपडेट और सुरक्षा चेतावनी',
    eventsDesc: 'कॉन्सर्ट, उत्सव और कार्यशालाएं',
    generalDesc: 'सेवा रखरखाव और समाचार',
    version: 'संस्करण',
    build: 'बिल्ड',
    ticker: 'नवीनतम अपडेट: पिंपरी चिंचवड में नए स्वास्थ्य केंद्र खोले गए हैं। सुरक्षित रहें और स्थानीय दिशानिर्देशों का पालन करें।',
    getTickets: 'टिकट प्राप्त करें / RSVP',
    call: 'कॉल करें',
    whatsapp: 'व्हाट्सएप',
    map: 'मानचित्र',
    share: 'शेयर करें',
    reviews: 'समीक्षाएं',
    addReview: 'समीक्षा जोड़ें',
    rating: 'रेटिंग',
    comment: 'टिप्पणी',
    submit: 'सबमिट करें',
    cancel: 'रद्द करें',
    writeReview: 'अपनी समीक्षा यहाँ लिखें...',
    noReviews: 'अभी तक कोई समीक्षा नहीं। समीक्षा करने वाले पहले व्यक्ति बनें!',
    follow: 'फॉलो करें',
    following: 'फॉलो कर रहे हैं',
    unfollow: 'अनफॉलो करें',
    statusUpdates: 'स्टेटस अपडेट',
    latestUpdate: 'नवीनतम अपडेट',
    noUpdates: 'इस व्यवसाय से कोई हालिया अपडेट नहीं है।',
    followedBusinesses: 'फॉलो किए गए व्यवसाय',
    reply: 'जवाब दें',
    followers: 'फॉलोअर्स',
    status: 'स्टेटस',
    updates: 'अपडेट्स',
    prime: 'सिटी दोस्त प्राइम',
    upgradePrime: 'प्राइम अपग्रेड करें',
    wallet: 'वॉलेट',
    referEarn: 'रेफर करें और कमाएं',
    balance: 'बैलेंस',
    payPrime: '₹499 का भुगतान करें और अपग्रेड करें',
    primeBenefits: 'प्राइम के फायदे',
    earnViews: 'स्टेटस देखने पर ₹1 कमाएं',
    earnOffers: 'ऑफर देखने पर ₹2 कमाएं',
    earnReviews: 'समीक्षा देने पर ₹5 कमाएं',
    earnRefer: 'प्रत्येक रेफरल पर ₹50 कमाएं',
    earnedMsg: 'कमाए',
  }
};

const categories = [
  { 
    id: 'emergency', 
    label: 'Emergency', 
    icon: Siren,
    subcategories: ['Police', 'Fire Brigade', 'Ambulance', 'Blood Bank', 'Disaster Management']
  },
  { 
    id: 'health', 
    label: 'Health', 
    icon: HeartPulse,
    subcategories: ['Hospitals', 'Diagnostic Centers', 'Pharmacies', 'Yoga & Fitness', 'Ayurveda']
  },
  { 
    id: 'doctors', 
    label: 'Doctors', 
    icon: Stethoscope,
    subcategories: ['General Physician', 'Pediatrician', 'Dentist', 'Cardiologist', 'Orthopedic']
  },
  { 
    id: 'education', 
    label: 'Education', 
    icon: GraduationCap,
    subcategories: ['Schools', 'Colleges', 'Coaching Classes', 'Libraries', 'Vocational Training']
  },
  { 
    id: 'food', 
    label: 'Food Zone', 
    icon: Utensils,
    subcategories: ['Restaurants', 'Cafes', 'Fast Food', 'Bakeries', 'Street Food']
  },
  { 
    id: 'hotels', 
    label: 'Hotels', 
    icon: Hotel,
    subcategories: ['Luxury Hotels', 'Budget Hotels', 'Guest Houses', 'Resorts', 'Lodging']
  },
  { 
    id: 'shops', 
    label: 'Shops', 
    icon: Store,
    subcategories: ['Grocery', 'Clothing', 'Electronics', 'Footwear', 'Furniture']
  },
  { 
    id: 'showroom', 
    label: 'Showroom', 
    icon: ShoppingBag,
    subcategories: ['Car Showrooms', 'Bike Showrooms', 'Jewelry', 'Watch Stores', 'Appliances']
  },
  { 
    id: 'marriage', 
    label: 'Marriage', 
    icon: Heart,
    subcategories: ['Marriage Halls', 'Decorators', 'Catering', 'Photography', 'Bridal Wear']
  },
  { 
    id: 'services', 
    label: 'Services', 
    icon: Wrench,
    subcategories: ['Plumbing', 'Electrical', 'AC Repair', 'Cleaning', 'Pest Control']
  },
  { 
    id: 'rent', 
    label: 'Rent', 
    icon: Key,
    subcategories: ['Apartments', 'Commercial Shops', 'Offices', 'PG / Hostels', 'Warehouses']
  },
  { 
    id: 'companies', 
    label: 'Companies', 
    icon: Factory,
    subcategories: ['IT Companies', 'Manufacturing', 'Logistics', 'Real Estate', 'Startups']
  },
  { 
    id: 'consultants', 
    label: 'Consultants', 
    icon: Users,
    subcategories: ['Legal Advice', 'Financial Planning', 'Tax Consultants', 'HR Services', 'Visa/Passport']
  },
  { 
    id: 'construction', 
    label: 'Construction', 
    icon: HardHat,
    subcategories: ['Architects', 'Civil Engineers', 'Interior Design', 'Building Materials', 'Contractors']
  },
  { 
    id: 'job', 
    label: 'Job', 
    icon: Briefcase,
    subcategories: ['Full-time Jobs', 'Part-time Jobs', 'Work from Home', 'Freelance', 'Internships']
  },
  { 
    id: 'transports', 
    label: 'Transports', 
    icon: Truck,
    subcategories: ['Cabs/Taxis', 'Bus Services', 'Packers & Movers', 'Vehicle Rentals', 'Couriers']
  },
  { 
    id: 'gov', 
    label: 'Govt/Bank', 
    icon: Landmark,
    subcategories: ['Municipal Office', 'Post Office', 'Public Banks', 'Private Banks', 'Aadhaar Centers']
  },
  { 
    id: 'events', 
    label: 'Events', 
    icon: Calendar,
    subcategories: ['Music Concerts', 'Workshops', 'Sports Events', 'Festivals', 'Business Seminars']
  },
  { 
    id: 'vote', 
    label: 'Vote', 
    icon: Vote,
    subcategories: ['Voter Registration', 'Polling Booths', 'Candidate Info', 'Election News', 'Results']
  },
];

const banners = [
  {
    id: 1,
    image: "https://picsum.photos/seed/mobile1/800/400",
    title: "City Care Hospital",
    subtitle: "Best Healthcare in PCMC",
    isPro: true,
    serviceId: 's1'
  },
  {
    id: 2,
    image: "https://picsum.photos/seed/city1/800/400",
    title: "City Events",
    subtitle: "Stay updated with local news",
    isPro: false
  },
  {
    id: 3,
    image: "https://picsum.photos/seed/food1/800/400",
    title: "Pune Central Mall",
    subtitle: "End of season sale: Up to 50% off!",
    isPro: true,
    serviceId: 's4'
  }
];

class ErrorBoundary extends (Component as any) {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if ((this as any).state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 text-center">
          <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-6">
              We encountered an error while loading the application. Please try refreshing the page.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all"
            >
              Refresh Page
            </button>
            {process.env.NODE_ENV === 'development' && (
              <pre className="mt-6 p-4 bg-gray-100 rounded-lg text-left text-xs overflow-auto max-h-40">
                {String((this as any).state.error)}
              </pre>
            )}
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

function App() {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [dbCategories, setDbCategories] = useState<any[]>([]);
  const [dbBanners, setDbBanners] = useState<any[]>([]);
  const [dbSettings, setDbSettings] = useState<any>({});

  useEffect(() => {
    const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      if (!snapshot.empty) {
        setDbCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    });

    const unsubBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
      if (!snapshot.empty) {
        setDbBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        setDbSettings(doc.data());
      }
    });

    return () => {
      unsubCategories();
      unsubBanners();
      unsubSettings();
    };
  }, []);

  const activeCategories = dbCategories.length > 0 ? dbCategories : categories;
  const activeBanners = dbBanners.length > 0 ? dbBanners : banners;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<typeof activeCategories[0] | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<any | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [filterVerified, setFilterVerified] = useState(false);
  const [sortByRating, setSortByRating] = useState(false);
  const [services, setServices] = useState([
    {
      id: 's1',
      name: 'City Care Hospital',
      address: 'Sector 24, Pradhikaran, Nigdi, Pimpri-Chinchwad',
      phone: '+91 20 2765 1234',
      whatsapp: '919876543210',
      location: 'https://maps.google.com',
      hours: 'Open 24 Hours',
      rating: 4.5,
      type: 'business',
      categoryId: 'health',
      subcategoryId: 'Hospitals',
      verified: true,
      cityId: 'pcmc',
      reviews: [
        { id: 1, user: 'Rahul S.', rating: 5, comment: 'Excellent service and very professional doctors.', date: '2 days ago' },
        { id: 2, user: 'Priya M.', rating: 4, comment: 'Good facilities, but waiting time can be long.', date: '1 week ago' }
      ],
      statusUpdates: [
        { id: 1, type: 'video', content: 'Check out our new facility!', mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-medical-team-walking-in-a-hospital-corridor-40156-large.mp4', date: '2 hours ago', timestamp: Date.now() - 7200000 },
        { id: 2, type: 'image', content: 'New specialized cardiac unit now operational!', mediaUrl: 'https://picsum.photos/seed/hosp1/800/1200', date: '1 day ago', timestamp: Date.now() - 86400000 },
        { id: 3, type: 'text', content: 'Free health checkup camp this Sunday.', date: '4 days ago', timestamp: Date.now() - 345600000 }
      ],
      followers: [
        { id: 'u1', name: 'Rahul S.', avatar: 'https://i.pravatar.cc/150?u=u1' },
        { id: 'u2', name: 'Priya M.', avatar: 'https://i.pravatar.cc/150?u=u2' },
        { id: 'u3', name: 'Amit K.', avatar: 'https://i.pravatar.cc/150?u=u3' }
      ]
    },
    {
      id: 's2',
      name: 'LifeLine Clinic',
      address: 'Chinchwad Station Road, Pimpri-Chinchwad',
      phone: '+91 20 2747 5678',
      whatsapp: '919876543211',
      location: 'https://maps.google.com',
      hours: '09:00 AM - 09:00 PM',
      rating: 4.2,
      type: 'business',
      categoryId: 'health',
      subcategoryId: 'Diagnostic Centers',
      verified: true,
      cityId: 'pcmc',
      reviews: [
        { id: 1, user: 'Amit K.', rating: 4, comment: 'Very clean and well-maintained hospital.', date: '3 days ago' }
      ],
      statusUpdates: [
        { id: 1, type: 'image', content: 'Now offering online consultations.', mediaUrl: 'https://picsum.photos/seed/clinic1/800/1200', date: '2 days ago', timestamp: Date.now() - 172800000 }
      ],
      followers: [
        { id: 'u4', name: 'Sneha P.', avatar: 'https://i.pravatar.cc/150?u=u4' },
        { id: 'u5', name: 'Vikram R.', avatar: 'https://i.pravatar.cc/150?u=u5' }
      ]
    },
    {
      id: 's3',
      name: 'Pimpri General Store',
      address: 'Main Market, Pimpri, Pimpri-Chinchwad',
      phone: '+91 20 2742 1122',
      whatsapp: '919876543212',
      location: 'https://maps.google.com',
      hours: '10:00 AM - 10:00 PM',
      rating: 4.0,
      type: 'business',
      categoryId: 'shops',
      subcategoryId: 'Grocery',
      verified: false,
      cityId: 'pcmc',
      reviews: [],
      statusUpdates: [
        { id: 1, type: 'image', content: 'Fresh stock of organic grains available!', mediaUrl: 'https://picsum.photos/seed/store1/800/1200', date: '5 hours ago', timestamp: Date.now() - 18000000 }
      ]
    },
    {
      id: 's4',
      name: 'Pune Central Mall',
      address: 'University Road, Shivajinagar, Pune',
      phone: '+91 20 6600 1234',
      whatsapp: '919876543213',
      location: 'https://maps.google.com',
      hours: '11:00 AM - 10:00 PM',
      rating: 4.4,
      type: 'business',
      categoryId: 'shops',
      subcategoryId: 'Clothing',
      verified: true,
      cityId: 'pune',
      reviews: [
        { id: 1, user: 'Sneha P.', rating: 5, comment: 'Best local food in the area!', date: '5 days ago' }
      ],
      statusUpdates: [
        { id: 1, type: 'image', content: 'End of season sale: Up to 50% off!', mediaUrl: 'https://picsum.photos/seed/mall1/800/1200', date: '1 hour ago', timestamp: Date.now() - 3600000 }
      ]
    },
    {
      id: 's5',
      name: 'Mumbai Marine Drive Hotel',
      address: 'Marine Drive, Mumbai',
      phone: '+91 22 2288 1234',
      whatsapp: '919876543214',
      location: 'https://maps.google.com',
      hours: 'Open 24 Hours',
      rating: 4.7,
      type: 'business',
      categoryId: 'hotels',
      subcategoryId: 'Luxury Hotels',
      verified: false,
      cityId: 'mumbai',
      reviews: []
    },
    {
      id: 's6',
      name: 'Global International School',
      address: 'Wakad Road, Pune',
      phone: '+91 20 1234 5678',
      whatsapp: '919876543215',
      location: 'https://maps.google.com',
      hours: '08:00 AM - 04:00 PM',
      rating: 4.6,
      type: 'business',
      categoryId: 'education',
      subcategoryId: 'Schools',
      verified: true,
      cityId: 'pune',
      courses: [
        { name: 'Primary Education (Grades 1-5)', duration: '5 Years', fee: '₹50,000/year' },
        { name: 'Secondary Education (Grades 6-10)', duration: '5 Years', fee: '₹65,000/year' },
        { name: 'Higher Secondary (Science/Commerce)', duration: '2 Years', fee: '₹80,000/year' }
      ],
      reviews: [],
      statusUpdates: [
        { id: 1, type: 'text', content: 'Admissions open for the academic year 2026-2027.', date: '2 days ago', timestamp: Date.now() - 172800000 }
      ]
    },
    {
      id: 's7',
      name: 'City Engineering College',
      address: 'Hinjewadi Phase 1, Pune',
      phone: '+91 20 8765 4321',
      whatsapp: '919876543216',
      location: 'https://maps.google.com',
      hours: '09:00 AM - 05:00 PM',
      rating: 4.3,
      type: 'business',
      categoryId: 'education',
      subcategoryId: 'Colleges',
      verified: true,
      cityId: 'pune',
      courses: [
        { name: 'B.Tech Computer Science', duration: '4 Years', fee: '₹1,20,000/year' },
        { name: 'B.Tech Information Technology', duration: '4 Years', fee: '₹1,10,000/year' },
        { name: 'M.Tech Data Science', duration: '2 Years', fee: '₹1,50,000/year' }
      ],
      reviews: []
    },
    {
      id: 's8',
      name: 'Success Coaching Center',
      address: 'Akurdi Railway Station Road, Pimpri-Chinchwad',
      phone: '+91 20 5555 6666',
      whatsapp: '919876543217',
      location: 'https://maps.google.com',
      hours: '07:00 AM - 09:00 PM',
      rating: 4.8,
      type: 'business',
      categoryId: 'education',
      subcategoryId: 'Coaching Classes',
      verified: true,
      cityId: 'pcmc',
      courses: [
        { name: 'JEE Main & Advanced Prep', duration: '2 Years', fee: '₹85,000/year' },
        { name: 'NEET Medical Entrance Prep', duration: '2 Years', fee: '₹90,000/year' },
        { name: 'MHT-CET Crash Course', duration: '3 Months', fee: '₹25,000' }
      ],
      reviews: [],
      statusUpdates: [
        { id: 1, type: 'image', content: 'Congratulations to our top scorers in JEE Mains!', mediaUrl: 'https://picsum.photos/seed/coaching1/800/1200', date: '3 days ago', timestamp: Date.now() - 259200000 }
      ]
    },
    {
      id: 'e1',
      name: 'PCMC Monsoon Marathon',
      address: 'Bhakti Shakti Chowk, Nigdi',
      date: 'Aug 15, 2026',
      time: '06:00 AM',
      location: 'https://maps.google.com',
      ticketUrl: 'https://example.com/tickets',
      rating: 4.8,
      type: 'event',
      categoryId: 'events',
      subcategoryId: 'Sports Events',
      category: 'Sports',
      cityId: 'pcmc',
      reviews: []
    },
    {
      id: 'e2',
      name: 'Tech Innovation Summit',
      address: 'Auto Cluster Exhibition Center, Chinchwad',
      date: 'Sept 10, 2026',
      time: '10:00 AM',
      location: 'https://maps.google.com',
      ticketUrl: 'https://example.com/rsvp',
      rating: 4.9,
      type: 'event',
      categoryId: 'events',
      subcategoryId: 'Business Seminars',
      category: 'Business',
      cityId: 'pcmc',
      reviews: [
        { id: 1, user: 'Vikram R.', rating: 5, comment: 'Amazing experience, world-class production!', date: '1 month ago' }
      ]
    },
    {
      id: 'e3',
      name: 'Pune Music Festival',
      address: 'Laxmi Lawns, Magarpatta, Pune',
      date: 'Oct 20, 2026',
      time: '04:00 PM',
      location: 'https://maps.google.com',
      ticketUrl: 'https://example.com/tickets',
      rating: 4.7,
      type: 'event',
      categoryId: 'events',
      subcategoryId: 'Music Concerts',
      category: 'Music',
      cityId: 'pune',
      reviews: []
    }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [showCityBanner, setShowCityBanner] = useState(false);
  const [bannerCountdown, setBannerCountdown] = useState(4);
  const [showBannerClose, setShowBannerClose] = useState(false);

  const handleCityChange = (city: any) => {
    setCurrentCity(city);
    setShowCityPicker(false);
    setShowCityBanner(true);
    setBannerCountdown(4);
    setShowBannerClose(false);
  };

  useEffect(() => {
    if (showCityBanner && bannerCountdown > 0) {
      const timer = setTimeout(() => setBannerCountdown(bannerCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (showCityBanner && bannerCountdown === 0) {
      setShowBannerClose(true);
    }
  }, [showCityBanner, bannerCountdown]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [userId] = useState(() => {
    let id = localStorage.getItem('city-dost-user-id');
    if (!id || id.length > 8) { // Replace old random IDs like CD012045892
      let lastId = parseInt(localStorage.getItem('city-dost-global-last-id') || '120');
      lastId += 1;
      localStorage.setItem('city-dost-global-last-id', lastId.toString());
      id = 'CD' + lastId;
      localStorage.setItem('city-dost-user-id', id);
    }
    return id;
  });

  const [isPrime, setIsPrime] = useState(() => JSON.parse(localStorage.getItem('city-dost-prime') || 'false'));
  const [walletBalance, setWalletBalance] = useState(() => parseInt(localStorage.getItem('city-dost-wallet') || '0'));
  const [showPrimeModal, setShowPrimeModal] = useState(false);
  const [showBusinessRegistrationModal, setShowBusinessRegistrationModal] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [showChangeBannerModal, setShowChangeBannerModal] = useState(false);
  const [newBannerUrl, setNewBannerUrl] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [postCategory, setPostCategory] = useState('');
  const [postSubcategory, setPostSubcategory] = useState('');
  const [postType, setPostType] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [toast, setToast] = useState<{message: string, amount: number} | null>(null);
  const [viewedStatuses, setViewedStatuses] = useState<string[]>(() => JSON.parse(localStorage.getItem('city-dost-viewed-statuses') || '[]'));
  const [reviewedServices, setReviewedServices] = useState<string[]>(() => JSON.parse(localStorage.getItem('city-dost-reviewed-services') || '[]'));
  const [statusWatchTime, setStatusWatchTime] = useState(0);

  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>('user');
  const canChangeBanner = () => userRole === 'admin' || userRole === 'sub-admin' || kycStatus === 'approved';
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [kycStatus, setKycStatus] = useState<string>('none');
  const [kycDetails, setKycDetails] = useState<any>(null);
  const [referralCode, setReferralCode] = useState<string>('');
  const [referredBy, setReferredBy] = useState<string>('');
  const [showKycModal, setShowKycModal] = useState(false);
  const [kycBusinessName, setKycBusinessName] = useState('');
  const [earnings, setEarnings] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '' });
  const [walletTab, setWalletTab] = useState<'earnings' | 'withdrawals'>('earnings');
  const [earningFilter, setEarningFilter] = useState<'all' | 'status' | 'offer' | 'review' | 'referral'>('all');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState('');
  const [withdrawDetails, setWithdrawDetails] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [kycStep, setKycStep] = useState(1);
  const [kycOtp, setKycOtp] = useState('');
  const [kycAadhar, setKycAadhar] = useState('');
  const [kycPan, setKycPan] = useState('');
  const [kycAddress, setKycAddress] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showMobileLogin, setShowMobileLogin] = useState(false);
  const [mobileNumber, setMobileNumber] = useState('');
  const [verificationId, setVerificationId] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<any>({ emergency: true, events: true, general: true });

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    };
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthReady) return;
    if (user) {
      const userPath = `users/${user.uid}`;
      const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setIsPrime(data.isPrime || false);
          setWalletBalance(data.walletBalance || 0);
          setFavorites(data.favorites || []);
          setPreferences(data.preferences || { emergency: true, events: true, general: true });
          setKycStatus(data.kycStatus || 'none');
          setKycDetails(data.kycDetails || null);
          setUserRole(data.role || 'user');
          setReferralCode(data.referralCode || '');
          setReferredBy(data.referredBy || '');
          if (data.kycDetails?.address) setKycAddress(data.kycDetails.address);
          if (data.kycDetails?.businessName) setKycBusinessName(data.kycDetails.businessName);
        } else {
          // Create user doc if it doesn't exist
          setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email || `user_${user.uid}@example.com`,
            displayName: user.displayName || 'User',
            photoURL: user.photoURL || '',
            isPrime: false,
            walletBalance: 0,
            favorites: [],
            preferences: { emergency: true, events: true, general: true },
            kycStatus: 'none',
            kycDetails: null,
            referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
            referredBy: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          }).catch(err => handleFirestoreError(err, OperationType.CREATE, userPath));
        }
      }, (err) => handleFirestoreError(err, OperationType.GET, userPath));

      // Fetch Earnings
      const earningsPath = 'earnings';
      const earningsQuery = query(
        collection(db, 'earnings'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const unsubscribeEarnings = onSnapshot(earningsQuery, (snapshot) => {
        const earningsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setEarnings(earningsData);
      }, (err) => handleFirestoreError(err, OperationType.LIST, earningsPath));

      // Fetch Withdrawals
      const withdrawalsPath = 'withdrawals';
      const withdrawalsQuery = query(
        collection(db, 'withdrawals'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const unsubscribeWithdrawals = onSnapshot(withdrawalsQuery, (snapshot) => {
        const withdrawalsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setWithdrawals(withdrawalsData);
      }, (err) => handleFirestoreError(err, OperationType.LIST, withdrawalsPath));

      // Fetch Tasks
      const tasksPath = 'tasks';
      const tasksQuery = query(
        collection(db, 'tasks'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
        const tasksData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setTasks(tasksData);
      }, (err) => handleFirestoreError(err, OperationType.LIST, tasksPath));

      return () => {
        unsubscribe();
        unsubscribeEarnings();
        unsubscribeWithdrawals();
        unsubscribeTasks();
      };
    } else {
      // Reset state when logged out
      setIsPrime(false);
      setWalletBalance(0);
      setFavorites([]);
      setKycStatus('none');
      setKycDetails(null);
    }
  }, [user, isAuthReady]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
      setToast({ message: 'Login failed', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleKycStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    // Simulate sending OTP
    setToast({ message: 'OTP sent to Aadhar linked mobile', amount: 0 });
    setTimeout(() => setToast(null), 3000);
    setKycStep(2);
  };

  const handleKycStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (kycOtp.length !== 6) {
      setToast({ message: 'Invalid OTP. Enter 6 digits.', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        kycStatus: 'approved',
        kycDetails: { aadhar: kycAadhar, pan: kycPan },
        updatedAt: serverTimestamp()
      });
      setToast({ message: 'KYC Approved Successfully!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowKycModal(false);
      setKycStep(1);
      setKycOtp('');
    } catch (error) {
      console.error('KYC submission failed:', error);
      setToast({ message: 'KYC submission failed: ' + (error as Error).message, amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleMobileLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
      const result = await signInWithPhoneNumber(auth, mobileNumber, recaptchaVerifier);
      setConfirmationResult(result);
      setToast({ message: 'OTP sent to your mobile', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      console.error('Mobile login failed:', error);
      setToast({ message: 'Failed to send OTP. Check number format (+91...)', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const verifyMobileOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    try {
      await confirmationResult.confirm(mobileOtp);
      setToast({ message: 'Logged in successfully!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowMobileLogin(false);
      setConfirmationResult(null);
      setMobileOtp('');
      setMobileNumber('');
    } catch (error) {
      console.error('OTP verification failed:', error);
      setToast({ message: 'Invalid OTP', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        email: editEmail || user.email,
        mobileNumber: editMobile || user.phoneNumber || '',
        updatedAt: serverTimestamp()
      });
      setToast({ message: 'Profile updated successfully!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowProfile(false);
    } catch (error) {
      console.error('Profile update failed:', error);
      setToast({ message: 'Failed to update profile', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amount = parseInt(withdrawAmount);
    if (isNaN(amount) || amount <= 0 || amount > walletBalance) {
      setToast({ message: 'Invalid amount', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    try {
      await addDoc(collection(db, 'withdrawals'), {
        userId: user.uid,
        amount,
        method: withdrawMethod,
        details: { accountInfo: withdrawDetails },
        status: 'pending',
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(db, 'users', user.uid), {
        walletBalance: walletBalance - amount,
        updatedAt: serverTimestamp()
      });
      setToast({ message: 'Withdrawal request submitted', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowWithdrawModal(false);
      setWithdrawAmount('');
      setWithdrawDetails('');
    } catch (error) {
      console.error('Withdrawal failed:', error);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setToast({ message: 'Please login to create tasks', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    if (!newTask.title.trim()) return;

    try {
      await addDoc(collection(db, 'tasks'), {
        userId: user.uid,
        title: newTask.title,
        description: newTask.description,
        dueDate: newTask.dueDate,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setToast({ message: 'Task created successfully!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowTaskModal(false);
      setNewTask({ title: '', description: '', dueDate: '' });
    } catch (error) {
      console.error('Task creation failed:', error);
      handleFirestoreError(error, OperationType.CREATE, 'tasks');
    }
  };

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    if (!user) return;
    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Task update failed:', error);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
      setToast({ message: 'Task deleted', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      console.error('Task deletion failed:', error);
    }
  };

  useEffect(() => {
    localStorage.setItem('city-dost-prime', JSON.stringify(isPrime));
  }, [isPrime]);

  useEffect(() => {
    localStorage.setItem('city-dost-viewed-statuses', JSON.stringify(viewedStatuses));
  }, [viewedStatuses]);

  useEffect(() => {
    localStorage.setItem('city-dost-reviewed-services', JSON.stringify(reviewedServices));
  }, [reviewedServices]);

  useEffect(() => {
    let interval: any;
    if (selectedStatus) {
      interval = setInterval(() => {
        setStatusWatchTime(prev => prev + 1);
      }, 1000);
    } else {
      setStatusWatchTime(0);
    }
    return () => clearInterval(interval);
  }, [selectedStatus]);

  const handleCloseStatus = () => {
    if (selectedStatus) {
      const statusId = selectedStatus.update.id;
      if (!viewedStatuses.includes(statusId)) {
        if (statusWatchTime >= 85) {
          addEarnings(1, t.earnViews, 'status');
          setViewedStatuses(prev => [...prev, statusId]);
        } else if (statusWatchTime >= 20) {
          addEarnings(0.15, t.earnViews, 'status');
          setViewedStatuses(prev => [...prev, statusId]);
        }
      }
    }
    setSelectedStatus(null);
  };

  useEffect(() => {
    localStorage.setItem('city-dost-wallet', walletBalance.toString());
  }, [walletBalance]);

  const addEarnings = async (amount: number, reason: string, type: 'status' | 'offer' | 'review' | 'referral') => {
    if (!isPrime || !user) return;
    if (kycStatus !== 'approved') {
      setToast({ message: 'Complete KYC to enable earnings!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    
    try {
      // Update balance in Firestore
      const userPath = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          walletBalance: walletBalance + amount,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }

      // Add earning record
      const earningsPath = 'earnings';
      try {
        await addDoc(collection(db, 'earnings'), {
          userId: user.uid,
          amount,
          reason,
          type,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, earningsPath);
      }

      setToast({ message: reason, amount });
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      console.error('Failed to add earnings:', error);
    }
  };
  
  const [currentCity, setCurrentCity] = useState(() => {
    const saved = localStorage.getItem('city-dost-city');
    return saved ? JSON.parse(saved) : cities[0];
  });

  const [currentLang, setCurrentLang] = useState(() => {
    const saved = localStorage.getItem('city-dost-lang');
    return saved || 'en';
  });

  const t = translations[currentLang];
  const activeTicker = dbSettings.tickerText || t.ticker;

  useEffect(() => {
    localStorage.setItem('city-dost-city', JSON.stringify(currentCity));
  }, [currentCity]);

  useEffect(() => {
    localStorage.setItem('city-dost-lang', currentLang);
  }, [currentLang]);

  const [followedBusinesses, setFollowedBusinesses] = useState<string[]>(() => {
    const saved = localStorage.getItem('city-dost-followed');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeTab, setActiveTab] = useState<'home' | 'favorites' | 'following' | 'status' | 'payments' | 'referrals' | 'tasks' | 'admin'>('home');

  useEffect(() => {
    if (!user || activeTab !== 'referrals') return;
    const q = query(collection(db, 'referrals'), where('referrerId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReferrals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user, activeTab]);

  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      title: 'Emergency Alert',
      message: 'Heavy rainfall expected in Nigdi area. Stay safe.',
      type: 'emergency',
      time: '10 mins ago',
      read: false
    },
    {
      id: 'n2',
      title: 'New Event',
      message: 'PCMC Monsoon Marathon registration is now open!',
      type: 'event',
      time: '2 hours ago',
      read: false
    },
    {
      id: 'n3',
      title: 'Service Update',
      message: 'Water supply maintenance in Sector 24 tomorrow.',
      type: 'general',
      time: '5 hours ago',
      read: true
    }
  ]);

  useEffect(() => {
    // Simulate a notification when a followed business updates status
    if (followedBusinesses.length > 0) {
      const timer = setTimeout(() => {
        const followedService = services.find(s => followedBusinesses.includes(s.id));
        if (followedService && followedService.statusUpdates && followedService.statusUpdates.length > 0) {
          const update = followedService.statusUpdates[0];
          const newNotification = {
            id: `sn-${Date.now()}`,
            title: `${followedService.name} ${t.updates}`,
            message: update.content,
            type: 'status',
            time: 'Just now',
            read: false,
            serviceId: followedService.id,
            updateId: update.id
          };
          setNotifications(prev => {
            if (prev.some(n => n.title === newNotification.title && n.message === newNotification.message)) {
              return prev;
            }
            return [newNotification, ...prev];
          });
        }
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [followedBusinesses, services, t.updates]);

  const updatePreferences = async (newPrefs: any) => {
    if (!user) {
      setPreferences(newPrefs);
      return;
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        preferences: newPrefs,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Failed to update preferences:', error);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  useEffect(() => {
    localStorage.setItem('city-dost-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('city-dost-followed', JSON.stringify(followedBusinesses));
  }, [followedBusinesses]);

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const toggleFollow = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFollowedBusinesses(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const filteredCategories = activeCategories.filter(cat => 
    (t[cat.id] || cat.label).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteCategories = activeCategories.filter(cat => favorites.includes(cat.id));

  const displayServices = services.filter(s => {
    const matchesCity = s.cityId === currentCity.id;
    const matchesType = selectedCategory?.id === 'events' ? s.type === 'event' : s.type === 'business';
    const matchesCategory = selectedCategory && selectedCategory.id !== 'events' ? s.categoryId === selectedCategory.id : true;
    const matchesSubcategory = selectedSubcategory ? s.subcategoryId === selectedSubcategory : true;
    const matchesVerified = filterVerified ? s.verified : true;
    return matchesCity && matchesType && matchesCategory && matchesSubcategory && matchesVerified;
  }).sort((a, b) => {
    if (sortByRating) {
      if (b.rating !== a.rating) return (b.rating || 0) - (a.rating || 0);
      return (b.reviews?.length || 0) - (a.reviews?.length || 0);
    }
    return 0;
  });

  const handleViewStatus = (service: any, update: any) => {
    setSelectedStatus({ service, update });
  };

  const handleViewOffer = (service: any) => {
    setSelectedService(service);
    addEarnings(2, t.earnOffers, 'offer');
  };

  const handleShare = (service: any) => {
    if (navigator.share) {
      navigator.share({
        title: service.name,
        text: `Check out ${service.name} in Pimpri Chinchwad!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      alert('Sharing is not supported on this browser');
    }
  };

  const handleSubmitReview = () => {
    if (!selectedService) return;
    
    const review = {
      id: Date.now(),
      user: 'You',
      rating: newReview.rating,
      comment: newReview.comment,
      date: 'Just now'
    };

    setServices(prev => prev.map(s => {
      if (s.id === selectedService.id) {
        return {
          ...s,
          reviews: [review, ...(s.reviews || [])]
        };
      }
      return s;
    }));

    // Update selected service to show new review
    setSelectedService((prev: any) => ({
      ...prev,
      reviews: [review, ...(prev.reviews || [])]
    }));

    setShowReviewForm(false);
    
    if (isPrime && newReview.comment.length >= 20 && !reviewedServices.includes(selectedService.id)) {
      addEarnings(5, t.earnReviews, 'review');
      setReviewedServices(prev => [...prev, selectedService.id]);
    }

    setNewReview({ rating: 5, comment: '' });
  };
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % activeBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-white max-w-md mx-auto shadow-2xl relative overflow-hidden">
      {/* KYC Pending Banner */}
      {user && kycStatus === 'pending' && (
        <div 
          onClick={() => setShowKycModal(true)}
          className="bg-yellow-100 border-b border-yellow-200 p-3 flex items-center justify-between cursor-pointer hover:bg-yellow-200 transition-colors z-30"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-yellow-900">KYC Verification Pending</p>
              <p className="text-[10px] text-yellow-700">Complete OTP verification to unlock earnings</p>
            </div>
          </div>
          <button className="text-xs font-bold text-yellow-900 bg-white/50 px-3 py-1 rounded-full border border-yellow-300">
            Verify Now
          </button>
        </div>
      )}
      {/* Header */}
      <header className="bg-[#D32F2F] text-white p-4 pt-6 shadow-lg z-40">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-bold leading-tight">{t.appName}</h1>
              <p className="text-xs opacity-90">{currentCity.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button 
                onClick={() => setShowWalletModal(true)}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold shadow-sm ${isPrime ? 'bg-yellow-400 text-yellow-900' : 'bg-white/20 text-white'}`}
              >
                <Wallet className="w-4 h-4" />
                ₹{walletBalance.toFixed(2)}
              </button>
            )}
            <button 
              onClick={() => setShowNotifications(true)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors relative"
            >
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-yellow-400 text-[#D32F2F] text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#D32F2F]">
                  {unreadCount}
                </span>
              )}
            </button>
            <button 
              onClick={() => setShowLangPicker(true)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <Languages className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            className="block w-full pl-10 pr-3 py-2 border border-transparent rounded-lg leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 sm:text-sm transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <Plus className="h-4 w-4 rotate-45" />
            </button>
          )}
        </div>
      </header>

      {/* News Ticker */}
      <div className="bg-white border-b border-gray-100 py-2 overflow-hidden whitespace-nowrap">
        <div className="inline-block animate-ticker text-[#D32F2F] font-bold text-sm">
          {activeTicker} &nbsp;&nbsp;&nbsp;&nbsp; {activeTicker}
        </div>
      </div>

      {/* Banner Carousel */}
      <div className="px-4 pt-4">
        <div className="relative w-full aspect-[2/1] bg-gray-200 overflow-hidden rounded-2xl shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentBanner}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
              className={`absolute inset-0 ${activeBanners[currentBanner]?.isPro ? 'cursor-pointer' : ''}`}
              onClick={() => {
                if (activeBanners[currentBanner]?.isPro && activeBanners[currentBanner]?.serviceId) {
                  const service = services.find(s => s.id === activeBanners[currentBanner].serviceId);
                  if (service) handleViewOffer(service);
                }
              }}
            >
              <img 
                src={activeBanners[currentBanner]?.image} 
                alt={activeBanners[currentBanner]?.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                <h2 className="text-lg font-bold">{activeBanners[currentBanner]?.title}</h2>
                <p className="text-xs opacity-90">{activeBanners[currentBanner]?.subtitle}</p>
              </div>
              {activeBanners[currentBanner]?.isPro && (
                <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-1 rounded-md shadow-sm flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" /> PRO
                </div>
              )}
              {canChangeBanner() && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowChangeBannerModal(true);
                  }}
                  className="absolute top-3 left-3 bg-white/80 text-black text-[10px] font-bold px-2 py-1 rounded-md shadow-sm"
                >
                  Change
                </button>
              )}
            </motion.div>
          </AnimatePresence>
          
          {/* Pagination Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {activeBanners.map((_, idx) => (
              <div 
                key={idx}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === currentBanner ? 'bg-white' : 'bg-white/50'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <main className="flex-1 p-4 pb-24">
        {activeTab === 'favorites' && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#D32F2F] fill-[#D32F2F]" />
              {t.favorites}
            </h2>
            {favoriteCategories.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <Heart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-500">{t.noFavs}</p>
                <button 
                  onClick={() => setActiveTab('home')}
                  className="mt-4 text-[#D32F2F] font-bold text-sm"
                >
                  {t.browse}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#D32F2F]" />
              Payments
            </h2>
            <div className="space-y-6">
              <button
                onClick={() => setShowBusinessRegistrationModal(true)}
                className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-2xl shadow-lg active:scale-95 transition-transform"
              >
                Register Prime Business
              </button>
              {[
                { title: 'Recharge', subs: ['Mobile', 'DTH', 'Fastag'] },
                { title: 'Bill Payment', subs: ['Electricity', 'Water', 'Gas', 'Broadband'] },
                { title: 'Loan Repayment', subs: ['Personal', 'Home', 'Car', 'Education'] },
                { title: 'Travel & Booking', subs: ['Bus', 'Flight', 'Train', 'Hotel'] },
                { title: 'Financial Services', subs: ['Insurance', 'Investments', 'Credit Card', 'Mutual Funds'] }
              ].map((category) => (
                <div key={category.title} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#D32F2F]" />
                    {category.title}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {category.subs.map((sub) => (
                      <div key={sub} className="bg-gray-50 p-2 rounded-lg text-center text-[10px] font-bold text-gray-600 hover:bg-[#D32F2F] hover:text-white cursor-pointer transition-all">
                        {sub}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'referrals' && (
          <div className="mb-6 p-4">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#D32F2F]" />
              Referrals
            </h2>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6">
              <h3 className="text-sm font-bold text-gray-800 mb-2">My Referral Details</h3>
              <p className="text-sm text-gray-600">Name: {user?.displayName || 'N/A'}</p>
              <p className="text-sm text-gray-600">Mobile: {user?.phoneNumber || 'N/A'}</p>
              <p className="text-sm text-gray-600 font-bold mt-2">Referral Code: {referralCode}</p>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-4">My Referral Team</h3>
            {referrals.length === 0 ? (
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-500">
                No referrals yet.
              </div>
            ) : (
              <div className="space-y-4">
                {referrals.map(ref => (
                  <div key={ref.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{ref.referredName}</p>
                      <p className="text-xs text-gray-500">ID: {ref.referredId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 uppercase font-bold">Referral Date</p>
                      <p className="text-xs font-medium text-gray-600">{ref.createdAt?.toDate().toLocaleDateString()}</p>
                      <p className="text-[10px] text-gray-500">{ref.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="mb-6 p-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-[#D32F2F]" />
                My Tasks
              </h2>
              <button 
                onClick={() => setShowTaskModal(true)}
                className="bg-[#D32F2F] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-md active:scale-95 transition-transform"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckSquare className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-500 font-medium">No tasks found.</p>
                <p className="text-xs text-gray-400 mt-1">Start by adding your first task!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks.map(task => (
                  <div 
                    key={task.id} 
                    className={`bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4 transition-all ${task.status === 'completed' ? 'opacity-60' : ''}`}
                  >
                    <button 
                      onClick={() => toggleTaskStatus(task.id, task.status)}
                      className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${task.status === 'completed' ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'}`}
                    >
                      {task.status === 'completed' && <CheckSquare className="w-4 h-4" />}
                    </button>
                    <div className="flex-1">
                      <h3 className={`font-bold text-gray-800 ${task.status === 'completed' ? 'line-through' : ''}`}>{task.title}</h3>
                      {task.description && <p className="text-sm text-gray-600 mt-1">{task.description}</p>}
                      <div className="flex items-center gap-4 mt-3">
                        {task.dueDate && (
                          <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase">
                            <Calendar className="w-3 h-3" />
                            Due: {task.dueDate}
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase">
                          <Clock className="w-3 h-3" />
                          {task.createdAt?.toDate().toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'status' && (
          <div className="mb-6">
            {/* Stories Bar */}
            {followedBusinesses.length > 0 && (
              <div className="mb-6 overflow-x-auto no-scrollbar">
                <div className="flex gap-4 pb-2">
                  {services.filter(s => followedBusinesses.includes(s.id) && s.statusUpdates?.length > 0).map(service => (
                    <div 
                      key={service.id} 
                      className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer"
                      onClick={() => handleViewStatus(service, service.statusUpdates[0])}
                    >
                      <div className="w-16 h-16 rounded-full p-0.5 border-2 border-[#D32F2F] bg-white relative">
                        <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center overflow-hidden relative">
                          {service.statusUpdates[0].type === 'image' ? (
                            <img 
                              src={service.statusUpdates[0].mediaUrl} 
                              alt="" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : service.statusUpdates[0].type === 'video' ? (
                            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                              <Play className="w-4 h-4 text-white fill-current" />
                            </div>
                          ) : (
                            <div className="bg-[#D32F2F] w-full h-full flex items-center justify-center text-white text-[8px] font-bold p-1 text-center">
                              {service.statusUpdates[0].content.substring(0, 20)}...
                            </div>
                          )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 bg-[#D32F2F] text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold border-2 border-white">
                          {service.statusUpdates.length}
                        </div>
                      </div>
                      <span className="text-[10px] font-medium text-gray-600 max-w-[64px] truncate">
                        {service.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Play className="w-5 h-5 text-[#D32F2F]" />
              {t.statusUpdates}
            </h2>
            {followedBusinesses.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <Play className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-500">Follow businesses to see their status updates here.</p>
                <button 
                  onClick={() => setActiveTab('home')}
                  className="mt-4 text-[#D32F2F] font-bold text-sm"
                >
                  {t.browse}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {services
                  .filter(s => followedBusinesses.includes(s.id) && s.statusUpdates?.length > 0)
                  .sort((a, b) => {
                    const timeA = a.statusUpdates[0].timestamp || 0;
                    const timeB = b.statusUpdates[0].timestamp || 0;
                    return timeB - timeA;
                  })
                  .map(service => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={service.id}
                    className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3" onClick={() => setSelectedService(service)}>
                      <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
                        <img src={`https://picsum.photos/seed/${service.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm">{service.name}</h3>
                        <p className="text-[10px] text-gray-500">{service.statusUpdates[0].date}</p>
                      </div>
                    </div>
                    
                    <div 
                      className="bg-gray-50 rounded-xl overflow-hidden cursor-pointer"
                      onClick={() => handleViewStatus(service, service.statusUpdates[0])}
                    >
                      {service.statusUpdates[0].type === 'image' ? (
                        <div className="aspect-video w-full relative">
                          <img 
                            src={service.statusUpdates[0].mediaUrl} 
                            alt="" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : service.statusUpdates[0].type === 'video' ? (
                        <div className="aspect-video w-full bg-black flex items-center justify-center relative">
                          <Play className="w-12 h-12 text-white/80 fill-current" />
                        </div>
                      ) : null}
                      <div className="p-3">
                        <p className="text-xs text-gray-800 leading-relaxed line-clamp-3 mb-2">
                          {service.statusUpdates[0].content}
                        </p>
                        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                          <span className="text-[10px] font-bold text-[#D32F2F] uppercase tracking-wider">
                            {t[service.categoryId] || service.categoryId}
                          </span>
                          <span className="text-[10px] font-medium text-gray-400">
                            {service.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'following' && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#D32F2F]" />
              {t.followedBusinesses}
            </h2>
            {followedBusinesses.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <UserPlus className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-500">You are not following any businesses yet.</p>
                <button 
                  onClick={() => setActiveTab('home')}
                  className="mt-4 text-[#D32F2F] font-bold text-sm"
                >
                  {t.browse}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {services.filter(s => followedBusinesses.includes(s.id)).map(service => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm active:scale-[0.98] transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden">
                          <img src={`https://picsum.photos/seed/${service.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            {service.name}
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
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && (
          <AdminPanel userRole={userRole} />
        )}

        {activeTab !== 'following' && activeTab !== 'admin' && (
          (activeTab === 'home' ? filteredCategories : favoriteCategories).length > 0 ? (
            <div className="grid grid-cols-4 gap-y-6 gap-x-2">
              {(activeTab === 'home' ? filteredCategories : favoriteCategories).map((cat) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={cat.id} 
                  className="flex flex-col items-center gap-1 group cursor-pointer relative"
                  onClick={() => setSelectedCategory(cat)}
                >
                  <button 
                    onClick={(e) => toggleFavorite(e, cat.id)}
                    className="absolute -top-1 -right-1 z-10 p-1 bg-white rounded-full shadow-sm border border-gray-100"
                  >
                    <Heart 
                      className={`w-3 h-3 ${favorites.includes(cat.id) ? 'text-[#D32F2F] fill-[#D32F2F]' : 'text-gray-300'}`} 
                    />
                  </button>
                  <div className="w-14 h-14 rounded-full bg-[#D32F2F] flex items-center justify-center text-white shadow-md transition-transform group-active:scale-90">
                    {(() => {
                      const Icon = (LucideIcons as any)[cat.icon] || LucideIcons.HelpCircle;
                      return <Icon className="w-7 h-7" strokeWidth={1.5} />;
                    })()}
                  </div>
                  <span className="text-[10px] text-center font-medium text-gray-700 leading-tight">
                    {t[cat.id] || cat.label}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : activeTab === 'home' && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Search className="w-12 h-12 mb-2 opacity-20" />
              <p className="text-sm">No services found for "{searchQuery}"</p>
            </div>
          )
        )}
      </main>

      {/* Subcategory Overlay */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center gap-4">
              <button 
                onClick={() => setSelectedCategory(null)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div>
                <h2 className="text-xl font-bold">{t[selectedCategory.id]}</h2>
                <p className="text-xs opacity-80">{t.selectSub}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                {selectedCategory.subcategories?.map((sub: string, idx: number) => (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={sub}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer active:bg-gray-100 transition-colors"
                    onClick={() => setSelectedSubcategory(sub)}
                  >
                    <span className="font-medium text-gray-800">{sub}</span>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-gray-100">
              <button 
                onClick={() => setSelectedCategory(null)}
                className="w-full py-3 bg-[#D32F2F] text-white rounded-xl font-bold shadow-lg active:scale-[0.98] transition-transform"
              >
                {t.back}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Viewer Overlay */}
      <AnimatePresence>
        {selectedStatus && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[300] bg-black flex flex-col max-w-md mx-auto"
          >
            {/* Progress Bar */}
            <div className="absolute top-4 left-4 right-4 z-10 flex gap-1">
              <div className="h-1 bg-white/30 flex-1 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 90, ease: 'linear' }}
                  onAnimationComplete={handleCloseStatus}
                  className="h-full bg-white"
                />
              </div>
            </div>

            {/* Header */}
            <div className="absolute top-8 left-4 right-4 z-10 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#D32F2F] flex items-center justify-center font-bold border border-white/20">
                  {selectedStatus.service.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-sm">{selectedStatus.service.name}</h3>
                  <p className="text-[10px] opacity-70">{selectedStatus.update.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-black/40 rounded-full backdrop-blur-md text-xs font-bold">
                  {statusWatchTime}s
                </div>
                <button 
                  onClick={handleCloseStatus}
                  className="p-2 bg-black/20 rounded-full backdrop-blur-md"
                >
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex items-center justify-center p-4 relative">
              {selectedStatus.update.type === 'video' ? (
                <video 
                  src={selectedStatus.update.mediaUrl} 
                  autoPlay 
                  playsInline
                  loop
                  className="max-w-full max-h-full object-contain rounded-xl"
                />
              ) : selectedStatus.update.type === 'image' ? (
                <img 
                  src={selectedStatus.update.mediaUrl} 
                  alt="" 
                  className="max-w-full max-h-full object-contain rounded-xl"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-white text-2xl font-bold text-center p-8">
                  {selectedStatus.update.content}
                </div>
              )}
              
              {/* Caption */}
              {(selectedStatus.update.type === 'image' || selectedStatus.update.type === 'video') && (
                <div className="absolute bottom-24 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent text-white text-center">
                  <p className="text-lg font-medium">{selectedStatus.update.content}</p>
                </div>
              )}
            </div>

            {/* Footer - Who is following */}
            <div className="p-4 bg-black/40 backdrop-blur-md border-t border-white/10 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center -space-x-2">
                    {(selectedStatus.service.followers || []).slice(0, 3).map((f: any) => (
                      <img 
                        key={f.id} 
                        src={f.avatar} 
                        alt={f.name} 
                        className="w-6 h-6 rounded-full border-2 border-black" 
                      />
                    ))}
                    {(selectedStatus.service.followers?.length || 0) > 3 && (
                      <div className="w-6 h-6 rounded-full bg-gray-800 border-2 border-black flex items-center justify-center text-[8px] font-bold">
                        +{(selectedStatus.service.followers?.length || 0) - 3}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-gray-400">
                    {selectedStatus.service.followers?.length || 0} {t.followers}
                  </span>
                </div>
                <button 
                  onClick={() => {
                    setSelectedService(selectedStatus.service);
                    handleCloseStatus();
                  }}
                  className="px-4 py-2 bg-white/10 rounded-full text-xs font-bold border border-white/20"
                >
                  {t.available}
                </button>
              </div>

              {/* Reply Section */}
              <div className="flex items-center gap-2 bg-white/10 p-2 rounded-full border border-white/20">
                <input 
                  type="text" 
                  placeholder={t.reply}
                  className="flex-1 bg-transparent border-none text-white text-sm px-2 focus:outline-none"
                />
                <button className="p-2 bg-[#D32F2F] rounded-full">
                  <MessageCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-[150]"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-4/5 max-w-[300px] bg-white z-[160] shadow-2xl flex flex-col"
            >
              <div className="bg-[#D32F2F] p-6 text-white">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-inner overflow-hidden">
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <MapPin className="w-10 h-10 text-[#D32F2F]" />
                    )}
                  </div>
                  <div className="bg-white/20 px-2 py-1 rounded text-xs font-mono font-bold">
                    ID: {userId}
                  </div>
                </div>
                <h2 className="text-xl font-bold">{user?.displayName || t.appName}</h2>
                <p className="text-xs opacity-80">{user?.email || t.tagline}</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {user ? (
                  <button 
                    onClick={() => {
                      setShowProfile(true);
                      setIsSidebarOpen(false);
                      setEditEmail(user.email || '');
                      setEditMobile(user.phoneNumber || '');
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors mb-4"
                  >
                    <User className="w-5 h-5 text-[#D32F2F]" />
                    <span className="font-bold">My Profile</span>
                  </button>
                ) : (
                  <div className="space-y-2 mb-4">
                    <button 
                      onClick={() => {
                        handleLogin();
                        setIsSidebarOpen(false);
                      }}
                      className="w-full flex items-center gap-4 p-4 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-800 transition-colors"
                    >
                      <span className="font-bold">Login with Google</span>
                    </button>
                    <button 
                      onClick={() => {
                        setShowMobileLogin(true);
                        setIsSidebarOpen(false);
                      }}
                      className="w-full flex items-center gap-4 p-4 rounded-xl bg-green-100 hover:bg-green-200 text-green-800 transition-colors"
                    >
                      <Phone className="w-5 h-5" />
                      <span className="font-bold">Login with Mobile</span>
                    </button>
                    <button 
                      onClick={() => {
                        setShowAdminLoginModal(true);
                        setIsSidebarOpen(false);
                      }}
                      className="w-full flex items-center gap-4 p-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors"
                    >
                      <User className="w-5 h-5" />
                      <span className="font-bold">Admin Login</span>
                    </button>
                  </div>
                )}
                <button 
                  onClick={() => {
                    setIsSidebarOpen(false);
                    if (isPrime) {
                      setShowWalletModal(true);
                    } else {
                      setShowPrimeModal(true);
                    }
                  }}
                  className="w-full flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-yellow-50 to-yellow-100/50 hover:bg-yellow-100 text-yellow-900 transition-colors border border-yellow-200/50 mb-2"
                >
                  <Crown className="w-5 h-5 text-yellow-600" />
                  <span className="font-bold">{isPrime ? t.primeBenefits : t.upgradePrime}</span>
                </button>
                <button 
                  onClick={() => {
                    setIsSidebarOpen(false);
                    if (isPrime) {
                      setShowPostModal(true);
                    } else {
                      setShowPrimeModal(true);
                    }
                  }}
                  className="w-full flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-red-50 to-red-100/50 hover:bg-red-100 text-red-900 transition-colors border border-red-200/50 mb-2"
                >
                  <Plus className="w-5 h-5 text-[#D32F2F]" />
                  <span className="font-bold">{t.postStatus}</span>
                </button>
                {[
                  { icon: Building2, label: t.changeCity, action: () => { setShowCityPicker(true); setIsSidebarOpen(false); } },
                  { icon: Globe, label: t.changeLang, action: () => { setShowLangPicker(true); setIsSidebarOpen(false); } },
                  { icon: Info, label: t.about, action: () => {} },
                  { icon: Settings, label: t.settings, action: () => { setShowSettings(true); setIsSidebarOpen(false); } },
                  { icon: Phone, label: t.support, action: () => {} },
                  { icon: ShieldCheck, label: t.privacy, action: () => {} },
                ].map((item, idx) => (
                  <button 
                    key={idx}
                    onClick={item.action}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 text-gray-700 transition-colors"
                  >
                    <item.icon className="w-5 h-5 text-[#D32F2F]" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </div>

              {user && (
                <div className="p-4 border-t border-gray-100">
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="font-bold">Logout</span>
                  </button>
                </div>
              )}

              <div className="p-6 border-t border-gray-100 text-center">
                <p className="text-[10px] text-gray-400">{t.version} 1.2.0 ({t.build} 2026)</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Notifications Overlay */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[120] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold">{t.notifications}</h2>
              </div>
              <button 
                onClick={markAllAsRead}
                className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full"
              >
                {t.markRead}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.map((n) => (
                <div 
                  key={n.id}
                  onClick={() => {
                    if (n.type === 'status') {
                      const service = services.find(s => s.id === n.serviceId);
                      const update = service?.statusUpdates.find((u: any) => u.id === n.updateId);
                      if (service && update) {
                        handleViewStatus(service, update);
                        setShowNotifications(false);
                      }
                    }
                  }}
                  className={`p-4 rounded-2xl border transition-colors cursor-pointer ${n.read ? 'bg-white border-gray-100' : 'bg-red-50 border-red-100'}`}
                >
                  <div className="flex gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      n.type === 'emergency' ? 'bg-red-100 text-red-600' : 
                      n.type === 'event' ? 'bg-blue-100 text-blue-600' : 
                      n.type === 'status' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {n.type === 'emergency' ? <AlertTriangle className="w-5 h-5" /> : 
                       n.type === 'event' ? <Calendar className="w-5 h-5" /> : 
                       n.type === 'status' ? <Play className="w-5 h-5" /> : <InfoIcon className="w-5 h-5" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className={`font-bold text-sm ${n.read ? 'text-gray-800' : 'text-red-900'}`}>{n.title}</h3>
                        <span className="text-[10px] text-gray-400">{n.time}</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">{n.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Overlay */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[130] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#37474F] text-white p-4 pt-6 flex items-center gap-4">
              <button 
                onClick={() => setShowSettings(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold">{t.preferences}</h2>
            </div>

            <div className="p-6 space-y-8">
              <div>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">{t.settings}</h3>
                <div className="space-y-4">
                  {[
                    { id: 'emergency', label: t.emergency, desc: t.emergencyDesc, icon: AlertTriangle, color: 'text-red-600' },
                    { id: 'events', label: t.events, desc: t.eventsDesc, icon: Calendar, color: 'text-blue-600' },
                    { id: 'general', label: t.general, desc: t.generalDesc, icon: InfoIcon, color: 'text-gray-600' }
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="flex gap-3">
                        <item.icon className={`w-5 h-5 mt-0.5 ${item.color}`} />
                        <div>
                          <p className="font-bold text-gray-800 text-sm">{item.label}</p>
                          <p className="text-[10px] text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setPreferences((prev: any) => ({ ...prev, [item.id]: !prev[item.id] }))}
                        className={`w-12 h-6 rounded-full transition-colors relative ${preferences[item.id] ? 'bg-green-500' : 'bg-gray-300'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${preferences[item.id] ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="w-full py-4 bg-[#D32F2F] text-white font-bold rounded-2xl shadow-lg active:scale-95 transition-transform"
                >
                  {t.save}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* City Picker Overlay */}
      <AnimatePresence>
        {showCityPicker && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            className="fixed inset-0 z-[140] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center gap-4">
              <button 
                onClick={() => setShowCityPicker(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold">{t.changeCity}</h2>
            </div>
            <div className="p-4 space-y-2">
              {cities.map((city) => (
                <div 
                  key={city.id}
                  onClick={() => {
                    handleCityChange(city);
                  }}
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${currentCity.id === city.id ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100 hover:bg-gray-50'}`}
                >
                  <div>
                    <p className="font-bold text-gray-800">{city.name}</p>
                    <p className="text-xs text-gray-500">{city.region}</p>
                  </div>
                  {currentCity.id === city.id && <CheckCircle2 className="w-5 h-5 text-[#D32F2F]" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Language Picker Overlay */}
      <AnimatePresence>
        {showLangPicker && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            className="fixed inset-0 z-[140] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center gap-4">
              <button 
                onClick={() => setShowLangPicker(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold">{t.changeLang}</h2>
            </div>
            <div className="p-4 space-y-2">
              {languages.map((lang) => (
                <div 
                  key={lang.id}
                  onClick={() => {
                    setCurrentLang(lang.id);
                    setShowLangPicker(false);
                  }}
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${currentLang === lang.id ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100 hover:bg-gray-50'}`}
                >
                  <div>
                    <p className="font-bold text-gray-800">{lang.native}</p>
                    <p className="text-xs text-gray-500">{lang.label}</p>
                  </div>
                  {currentLang === lang.id && <CheckCircle2 className="w-5 h-5 text-[#D32F2F]" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {selectedSubcategory && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[110] bg-gray-50 flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center gap-4">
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
                    transition={{ delay: idx * 0.1 }}
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900 text-lg flex items-center gap-1">
                        {service.name}
                        {service.verified && <CheckCircle2 className="w-4 h-4 text-blue-500 fill-blue-50" title="Verified Business" />}
                      </h3>
                      <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-bold">
                        ★ {service.rating}
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2 text-gray-500 text-sm mb-3">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <p>{service.address}</p>
                    </div>

                    {service.type === 'event' ? (
                      <div className="flex flex-wrap gap-4 mb-4">
                        <div className="flex items-center gap-2 text-gray-500 text-xs">
                          <Calendar className="w-4 h-4 text-[#D32F2F]" />
                          <span className="font-medium">{service.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-500 text-xs">
                          <Clock className="w-4 h-4 text-[#D32F2F]" />
                          <span className="font-medium">{service.time}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-gray-500 text-xs mb-4">
                        <Clock className="w-4 h-4" />
                        <span>{service.hours}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-4 gap-2">
                      {service.type === 'event' ? (
                        <>
                          <a 
                            href={service.ticketUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="col-span-2 flex items-center justify-center gap-2 p-3 rounded-xl bg-[#D32F2F] text-white active:scale-95 transition-transform shadow-sm"
                          >
                            <Ticket className="w-5 h-5" />
                            <span className="text-xs font-bold">{t.getTickets}</span>
                          </a>
                          <a 
                            href={service.location}
                            target="_blank"
                            rel="noreferrer"
                            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-orange-50 text-orange-600 active:scale-95 transition-transform"
                          >
                            <MapPin className="w-5 h-5" />
                            <span className="text-[10px] font-bold">{t.map}</span>
                          </a>
                          <button 
                            onClick={() => handleShare(service)}
                            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-gray-50 text-gray-600 active:scale-95 transition-transform"
                          >
                            <Share2 className="w-5 h-5" />
                            <span className="text-[10px] font-bold">{t.share}</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <a 
                            href={`tel:${service.phone}`}
                            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-blue-50 text-blue-600 active:scale-95 transition-transform"
                          >
                            <Phone className="w-5 h-5" />
                            <span className="text-[10px] font-bold">{t.call}</span>
                          </a>
                          <a 
                            href={`https://wa.me/${service.whatsapp}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-green-50 text-green-600 active:scale-95 transition-transform"
                          >
                            <MessageCircle className="w-5 h-5" />
                            <span className="text-[10px] font-bold">{t.whatsapp}</span>
                          </a>
                          <a 
                            href={service.location}
                            target="_blank"
                            rel="noreferrer"
                            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-orange-50 text-orange-600 active:scale-95 transition-transform"
                          >
                            <MapPin className="w-5 h-5" />
                            <span className="text-[10px] font-bold">{t.map}</span>
                          </a>
                          <button 
                            onClick={() => handleShare(service)}
                            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-gray-50 text-gray-600 active:scale-95 transition-transform"
                          >
                            <Share2 className="w-5 h-5" />
                            <span className="text-[10px] font-bold">{t.share}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              )))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            className="fixed inset-0 z-[150] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center gap-4">
              <button 
                onClick={() => setSelectedService(null)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold truncate">{selectedService.name}</h2>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
                      {selectedService.name}
                      {selectedService.verified && <CheckCircle2 className="w-5 h-5 text-blue-500 fill-blue-50" title="Verified Business" />}
                    </h2>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded text-sm font-bold">
                        ★ {selectedService.rating}
                      </div>
                      <span className="text-xs text-gray-500">({selectedService.reviews?.length || 0} {t.reviews})</span>
                      <div className="flex items-center gap-1 text-xs text-gray-500 ml-2">
                        <Users className="w-3 h-3" />
                        <span>{selectedService.followers?.length || 0} {t.followers}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => toggleFollow(e, selectedService.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all active:scale-95 ${
                        followedBusinesses.includes(selectedService.id) 
                          ? 'bg-green-50 text-green-600 border border-green-100' 
                          : 'bg-[#D32F2F] text-white shadow-md'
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
                    <button 
                      onClick={(e) => toggleFavorite(e, selectedService.id)}
                      className={`p-2 rounded-full transition-colors ${favorites.includes(selectedService.id) ? 'bg-red-50 text-[#D32F2F]' : 'bg-gray-50 text-gray-400'}`}
                    >
                      <Heart className={`w-6 h-6 ${favorites.includes(selectedService.id) ? 'fill-current' : ''}`} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (navigator.share) {
                          navigator.share({
                            title: selectedService.name,
                            text: `Check out ${selectedService.name} on City Dost!\nAddress: ${selectedService.address}\nPhone: ${selectedService.phone}`,
                            url: window.location.href,
                          }).catch(() => {});
                        } else {
                          navigator.clipboard.writeText(`${selectedService.name}\n${selectedService.address}\n${selectedService.phone}`);
                          alert('Details copied to clipboard!');
                        }
                      }}
                      className="p-2 rounded-full bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
                      title="Share"
                    >
                      <Share2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>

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
                    </>
                  ) : (
                    <div className="flex items-center gap-3 text-gray-600">
                      <Clock className="w-5 h-5 text-[#D32F2F]" />
                      <p className="text-sm">{selectedService.hours}</p>
                    </div>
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

                <div className="grid grid-cols-4 gap-3 mb-8">
                  {selectedService.type === 'event' ? (
                    <>
                      <a 
                        href={selectedService.ticketUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="col-span-2 flex items-center justify-center gap-2 p-4 rounded-2xl bg-[#D32F2F] text-white active:scale-95 transition-transform shadow-md"
                      >
                        <Ticket className="w-5 h-5" />
                        <span className="text-sm font-bold">{t.getTickets}</span>
                      </a>
                      <a 
                        href={selectedService.location}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-orange-50 text-orange-600 active:scale-95 transition-transform"
                      >
                        <MapPin className="w-6 h-6" />
                        <span className="text-[10px] font-bold">{t.map}</span>
                      </a>
                      <button 
                        onClick={() => handleShare(selectedService)}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gray-50 text-gray-600 active:scale-95 transition-transform"
                      >
                        <Share2 className="w-6 h-6" />
                        <span className="text-[10px] font-bold">{t.share}</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <a 
                        href={`tel:${selectedService.phone}`}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-blue-50 text-blue-600 active:scale-95 transition-transform"
                      >
                        <Phone className="w-6 h-6" />
                        <span className="text-[10px] font-bold">{t.call}</span>
                      </a>
                      <a 
                        href={`https://wa.me/${selectedService.whatsapp}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-green-50 text-green-600 active:scale-95 transition-transform"
                      >
                        <MessageCircle className="w-6 h-6" />
                        <span className="text-[10px] font-bold">{t.whatsapp}</span>
                      </a>
                      <a 
                        href={selectedService.location}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-orange-50 text-orange-600 active:scale-95 transition-transform"
                      >
                        <MapPin className="w-6 h-6" />
                        <span className="text-[10px] font-bold">{t.map}</span>
                      </a>
                      <button 
                        onClick={() => handleShare(selectedService)}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gray-50 text-gray-600 active:scale-95 transition-transform"
                      >
                        <Share2 className="w-6 h-6" />
                        <span className="text-[10px] font-bold">{t.share}</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Reviews Section */}
                <div className="border-t border-gray-100 pt-8">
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Form Modal */}
      <AnimatePresence>
        {showReviewForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[160] bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">{t.addReview}</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">{t.rating}</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                          className="p-1 transition-transform active:scale-90"
                        >
                          <Star className={`w-8 h-8 ${star <= newReview.rating ? 'text-yellow-400 fill-current' : 'text-gray-200'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">{t.comment}</label>
                    <textarea
                      value={newReview.comment}
                      onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                      placeholder={t.writeReview}
                      className="w-full h-32 p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all resize-none"
                    />
                    {isPrime && !reviewedServices.includes(selectedService?.id) && (
                      <p className={`text-xs mt-2 ${newReview.comment.length >= 20 ? 'text-green-600 font-bold' : 'text-gray-500'}`}>
                        {newReview.comment.length}/20 characters for ₹5 reward
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setShowReviewForm(false)}
                      className="flex-1 py-3 text-gray-500 font-bold text-sm hover:bg-gray-50 rounded-xl transition-colors"
                    >
                      {t.cancel}
                    </button>
                    <button
                      onClick={handleSubmitReview}
                      disabled={!newReview.comment.trim()}
                      className="flex-1 py-3 bg-[#D32F2F] text-white font-bold text-sm rounded-xl shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
                    >
                      {t.submit}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Business Registration Modal */}
      <AnimatePresence>
        {showBusinessRegistrationModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowBusinessRegistrationModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold mb-4">Register Prime Business</h2>
              <form className="space-y-4">
                <input type="text" placeholder="Business Name" className="w-full p-3 border rounded-xl" required />
                <input type="text" placeholder="Category" className="w-full p-3 border rounded-xl" required />
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
                  <p className="text-sm text-gray-500 mb-2">Upload Offer Banner/Video</p>
                  <input type="file" accept="image/*,video/*" className="w-full" />
                </div>
                <button type="submit" className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl">Register</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showAdminLoginModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowAdminLoginModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold mb-4">Admin Login</h2>
              <form 
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (adminUsername === 'admin' && adminPassword === 'admin') {
                    setUserRole('admin');
                    setKycStatus('approved');
                    setShowAdminLoginModal(false);
                    setToast({ message: 'Admin login successful and KYC approved', amount: 0 });
                    setTimeout(() => setToast(null), 3000);
                  } else {
                    setToast({ message: 'Invalid credentials', amount: 0 });
                    setTimeout(() => setToast(null), 3000);
                  }
                }}
              >
                <input type="text" placeholder="Username" className="w-full p-3 border rounded-xl" value={adminUsername} onChange={e => setAdminUsername(e.target.value)} required />
                <input type="password" placeholder="Password" className="w-full p-3 border rounded-xl" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} required />
                <button type="submit" className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl">Login</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Change Banner Modal */}
      <AnimatePresence>
        {showChangeBannerModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowChangeBannerModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold mb-4">Change Banner</h2>
              <form 
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  // TODO: Implement actual banner change logic
                  setToast({ message: 'Banner change requested (placeholder)', amount: 0 });
                  setTimeout(() => setToast(null), 3000);
                  setShowChangeBannerModal(false);
                }}
              >
                <input type="text" placeholder="Image/Video URL" className="w-full p-3 border rounded-xl" value={newBannerUrl} onChange={e => setNewBannerUrl(e.target.value)} required />
                <button type="submit" className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl">Save</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prime Modal */}
      <AnimatePresence>
        {showPrimeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowPrimeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 p-6 text-white text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <Crown className="w-16 h-16 mx-auto mb-4 drop-shadow-md" />
                <h2 className="text-2xl font-bold mb-1">{t.prime}</h2>
                <p className="text-yellow-100 text-sm font-medium">Unlock exclusive earning features</p>
              </div>
              <div className="p-6 space-y-6">
                <div className="space-y-4">
                  <h3 className="font-bold text-gray-800 border-b pb-2">{t.primeBenefits}</h3>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                      <Gift className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-800">{t.referEarn}</p>
                      <p className="text-xs text-gray-500">{t.earnRefer}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <Play className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-800">Status Views</p>
                      <p className="text-xs text-gray-500">{t.earnViews}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
                      <Gift className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-800">Offer Views</p>
                      <p className="text-xs text-gray-500">{t.earnOffers}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                      <Star className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-800">Write Reviews</p>
                      <p className="text-xs text-gray-500">{t.earnReviews}</p>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    if (!user) {
                      setToast({ message: 'Please login first', amount: 0 });
                      setTimeout(() => setToast(null), 3000);
                      return;
                    }
                    if (kycStatus === 'none' || kycStatus === 'rejected') {
                      setShowPrimeModal(false);
                      setShowKycModal(true);
                      return;
                    }
                    if (kycStatus === 'pending') {
                      setToast({ message: 'KYC is pending verification', amount: 0 });
                      setTimeout(() => setToast(null), 3000);
                      return;
                    }
                    // If approved, process payment
                    updateDoc(doc(db, 'users', user.uid), {
                      isPrime: true,
                      updatedAt: serverTimestamp()
                    }).then(() => {
                      setShowPrimeModal(false);
                      setToast({ message: 'Welcome to Prime!', amount: 0 });
                      setTimeout(() => setToast(null), 3000);
                    });
                  }}
                  className="w-full py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  <Crown className="w-5 h-5" />
                  {kycStatus === 'approved' ? t.payPrime : 'Complete KYC to Join'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Modal */}
      <AnimatePresence>
        {showProfile && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 z-[200] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center gap-4">
              <button 
                onClick={() => setShowProfile(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold">My Profile</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-100 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-inner overflow-hidden border-4 border-white shadow-lg">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User className="w-12 h-12 text-gray-300" />
                  )}
                </div>
                <h3 className="text-xl font-bold text-gray-900">{user?.displayName || 'User'}</h3>
                <p className="text-sm text-gray-500">ID: {userId}</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                  <input 
                    type="email" 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={editEmail}
                    onChange={e => setEditEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Mobile Number</label>
                  <input 
                    type="tel" 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={editMobile}
                    onChange={e => setEditMobile(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform"
                >
                  Save Changes
                </button>
              </form>

              {kycStatus === 'approved' && kycDetails && (
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
                  <div className="flex items-center gap-2 text-green-600 mb-2">
                    <ShieldCheck className="w-5 h-5" />
                    <span className="font-bold">Verified Identity</span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Aadhar Number</p>
                      <p className="text-sm font-mono text-gray-800">XXXX XXXX {kycDetails.aadhar?.slice(-4)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">PAN Number</p>
                      <p className="text-sm font-mono text-gray-800">{kycDetails.pan}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Login Modal */}
      <AnimatePresence>
        {showMobileLogin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowMobileLogin(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-green-600 p-6 text-white text-center">
                <h2 className="text-2xl font-bold mb-1">Mobile Login</h2>
                <p className="text-green-100 text-sm font-medium">
                  {!confirmationResult ? 'Enter your mobile number' : 'Enter 6-digit OTP'}
                </p>
              </div>
              
              {!confirmationResult ? (
                <form onSubmit={handleMobileLogin} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Mobile Number</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="+91 9876543210"
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                      value={mobileNumber}
                      onChange={e => setMobileNumber(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-green-600 text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform"
                  >
                    Send OTP
                  </button>
                </form>
              ) : (
                <form onSubmit={verifyMobileOtp} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Enter OTP</label>
                    <input 
                      type="text" 
                      required
                      pattern="\d{6}"
                      maxLength={6}
                      placeholder="123456"
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-center tracking-[0.5em] font-mono text-lg"
                      value={mobileOtp}
                      onChange={e => setMobileOtp(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-green-600 text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform"
                  >
                    Verify & Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmationResult(null)}
                    className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl active:scale-95 transition-transform"
                  >
                    Back
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recaptcha Container */}
      <div id="recaptcha-container"></div>

      {/* KYC Modal */}
      <AnimatePresence>
        {showKycModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowKycModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-blue-600 p-6 text-white text-center">
                <h2 className="text-2xl font-bold mb-1">Verify Identity</h2>
                <p className="text-blue-100 text-sm font-medium">
                  {kycStep === 1 ? 'Required for Prime Membership' : 'Enter Aadhar OTP'}
                </p>
              </div>
              {kycStep === 1 ? (
                <form onSubmit={handleKycStep1Submit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Aadhar Card Number</label>
                    <input 
                      type="text" 
                      required
                      pattern="\d{12}"
                      placeholder="12 digit Aadhar number"
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      value={kycAadhar}
                      onChange={e => setKycAadhar(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">PAN Card Number</label>
                    <input 
                      type="text" 
                      required
                      pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                      placeholder="ABCDE1234F"
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                      value={kycPan}
                      onChange={e => setKycPan(e.target.value.toUpperCase())}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform"
                  >
                    Send OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowKycModal(false);
                      setKycStep(1);
                    }}
                    className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl active:scale-95 transition-transform"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <form onSubmit={handleKycStep2Submit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Enter 6-digit OTP</label>
                    <input 
                      type="text" 
                      required
                      pattern="\d{6}"
                      maxLength={6}
                      placeholder="123456"
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-center tracking-[0.5em] font-mono text-lg"
                      value={kycOtp}
                      onChange={e => setKycOtp(e.target.value.replace(/\D/g, ''))}
                    />
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      OTP sent to mobile number linked with Aadhar ending in {kycAadhar.slice(-4)}
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-green-600 text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform"
                  >
                    Verify & Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setKycStep(1)}
                    className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl active:scale-95 transition-transform"
                  >
                    Back
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post Modal */}
      <AnimatePresence>
        {showPostModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">{t.postStatus}</h3>
                  <button onClick={() => setShowPostModal(false)} className="p-2 bg-gray-100 rounded-full">
                    <X className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    As a Prime Member, you can post status updates and offers to reach more customers.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Select Category</label>
                      <select 
                        value={postCategory}
                        onChange={(e) => {
                          setPostCategory(e.target.value);
                          setPostSubcategory('');
                        }}
                        className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all"
                      >
                        <option value="">Choose a category...</option>
                        {activeCategories.map(c => (
                          <option key={c.id} value={c.id}>{t[c.id] || c.label}</option>
                        ))}
                      </select>
                    </div>

                    {postCategory && (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Select Subcategory</label>
                        <select 
                          value={postSubcategory}
                          onChange={(e) => setPostSubcategory(e.target.value)}
                          className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all"
                        >
                          <option value="">Choose a subcategory...</option>
                          {activeCategories.find(c => c.id === postCategory)?.subcategories?.map((sub: string) => (
                            <option key={sub} value={sub}>{sub}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {postCategory && postSubcategory && (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Status Type</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['photo', 'video', 'text'].map(type => (
                            <button
                              key={type}
                              onClick={() => setPostType(type)}
                              className={`p-2 rounded-xl border text-sm font-bold capitalize transition-all ${
                                postType === type 
                                  ? 'bg-[#D32F2F] text-white border-[#D32F2F]' 
                                  : 'bg-white text-gray-600 border-gray-200 hover:border-[#D32F2F]'
                              }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {postType && (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          {postType === 'text' ? 'Status Message' : 'Caption'}
                        </label>
                        <textarea
                          value={postContent}
                          onChange={(e) => setPostContent(e.target.value)}
                          placeholder="What's on your mind?"
                          className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all h-24 resize-none"
                        />
                      </div>
                    )}

                    {(postType === 'photo' || postType === 'video') && (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Select Media</label>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setPostMediaUrl(URL.createObjectURL(file));
                            }
                          }}
                          className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all"
                        />
                      </div>
                    )}
                  </div>

                  <button 
                    disabled={!postCategory || !postSubcategory || !postType || !postContent}
                    onClick={() => {
                      const newUpdate = {
                        id: Date.now(),
                        type: postType === 'photo' ? 'image' : postType,
                        content: postContent,
                        mediaUrl: postMediaUrl || (postType === 'photo' ? `https://picsum.photos/seed/${Date.now()}/800/1200` : ''),
                        date: 'Just now',
                        timestamp: Date.now()
                      };

                      // For demo purposes, we'll add it to the first business in the selected category
                      const targetService = services.find(s => s.categoryId === postCategory);
                      if (targetService) {
                        setServices(prev => prev.map(s => {
                          if (s.id === targetService.id) {
                            return {
                              ...s,
                              statusUpdates: [newUpdate, ...(s.statusUpdates || [])]
                            };
                          }
                          return s;
                        }));
                        
                        // Add notification for followers
                        const newNotification = {
                          id: `sn-${Date.now()}`,
                          title: `${targetService.name} ${t.updates}`,
                          message: postContent,
                          type: 'status',
                          time: 'Just now',
                          read: false,
                          serviceId: targetService.id,
                          updateId: newUpdate.id
                        };
                        setNotifications(prev => [newNotification, ...prev]);
                      }

                      setShowPostModal(false);
                      setPostCategory('');
                      setPostSubcategory('');
                      setPostType('');
                      setPostContent('');
                      setPostMediaUrl('');
                    }}
                    className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 mt-4"
                  >
                    Create Post
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wallet Modal */}
      <AnimatePresence>
        {showWalletModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowWalletModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-gradient-to-br from-green-500 to-emerald-700 p-6 text-white text-center relative">
                <Wallet className="w-12 h-12 mx-auto mb-3 opacity-90" />
                <p className="text-green-100 text-sm font-medium mb-1">{t.balance}</p>
                <h2 className="text-4xl font-bold mb-4">₹{walletBalance.toFixed(2)}</h2>
                
                {user && kycStatus !== 'approved' && (
                  <div className="mb-4 bg-black/10 rounded-xl p-2 flex items-center justify-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-yellow-300" />
                    <span className="text-[10px] font-bold text-yellow-100">KYC Status: {kycStatus.toUpperCase()}</span>
                  </div>
                )}

                <button 
                  onClick={() => {
                    if (!user) {
                      setToast({ message: 'Please login first', amount: 0 });
                      setTimeout(() => setToast(null), 3000);
                      return;
                    }
                    if (walletBalance <= 0) {
                      setToast({ message: 'Insufficient balance', amount: 0 });
                      setTimeout(() => setToast(null), 3000);
                      return;
                    }
                    setShowWalletModal(false);
                    setShowWithdrawModal(true);
                  }}
                  className="bg-white text-green-700 px-6 py-2 rounded-full font-bold text-sm shadow-md active:scale-95 transition-transform"
                >
                  Withdraw Money
                </button>
              </div>

              <div className="p-4 bg-gray-50 border-b border-gray-100 flex gap-2">
                <button 
                  onClick={() => setWalletTab('earnings')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${walletTab === 'earnings' ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-200'}`}
                >
                  Earnings
                </button>
                <button 
                  onClick={() => setWalletTab('withdrawals')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${walletTab === 'withdrawals' ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-200'}`}
                >
                  Withdrawals
                </button>
              </div>

              <div className="p-4 max-h-[400px] overflow-y-auto">
                {walletTab === 'earnings' ? (
                  <div className="space-y-4">
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                      {['all', 'status', 'offer', 'review', 'referral'].map((f) => (
                        <button
                          key={f}
                          onClick={() => setEarningFilter(f as any)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${earningFilter === f ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-white text-gray-500 border border-gray-200'}`}
                        >
                          {f.toUpperCase()}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-3">
                      {earnings
                        .filter(e => earningFilter === 'all' || e.type === earningFilter)
                        .map((earning) => (
                        <div key={earning.id} className="bg-white p-3 rounded-xl border border-gray-100 flex justify-between items-center shadow-sm">
                          <div>
                            <p className="text-sm font-bold text-gray-800">{earning.reason}</p>
                            <p className="text-[10px] text-gray-400">
                              {earning.createdAt?.toDate ? earning.createdAt.toDate().toLocaleString() : 'Just now'}
                            </p>
                          </div>
                          <p className="text-sm font-bold text-green-600">+₹{earning.amount}</p>
                        </div>
                      ))}
                      {earnings.filter(e => earningFilter === 'all' || e.type === earningFilter).length === 0 && (
                        <div className="text-center py-8">
                          <p className="text-sm text-gray-400">No earnings found</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {withdrawals.map((w) => (
                      <div key={w.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-sm font-bold text-gray-800">Withdrawal Request</p>
                            <p className="text-[10px] text-gray-400">
                              {w.createdAt?.toDate ? w.createdAt.toDate().toLocaleString() : 'Just now'}
                            </p>
                          </div>
                          <p className="text-sm font-bold text-gray-900">₹{w.amount}</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-gray-500 uppercase font-medium">{w.method}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            w.status === 'success' ? 'bg-green-100 text-green-700' :
                            w.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {w.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {withdrawals.length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-sm text-gray-400">No withdrawal history</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="p-4 border-t border-gray-100">
                <button
                  onClick={() => setShowWalletModal(false)}
                  className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl active:scale-95 transition-transform"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[300] bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 min-w-[200px]"
          >
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 text-green-400">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-300">{toast.message}</p>
              {toast.amount > 0 && (
                <p className="text-sm font-bold text-green-400">+{toast.amount} ₹</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#37474F] text-white flex items-center justify-around py-3 px-2 border-t border-gray-700 z-50">
        <div 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'home' ? 'text-[#D32F2F]' : 'opacity-70 hover:opacity-100'}`}
        >
          <Home className="w-6 h-6" />
          <span className="text-[10px] font-bold">{t.home}</span>
        </div>
        <div 
          onClick={() => setActiveTab('status')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'status' ? 'text-[#D32F2F]' : 'opacity-70 hover:opacity-100'}`}
        >
          <Play className="w-6 h-6" />
          <span className="text-[10px] font-bold">{t.statusUpdates}</span>
        </div>
        
        {/* Payments Tab */}
        <div 
          onClick={() => setActiveTab('payments')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'payments' ? 'text-[#D32F2F]' : 'opacity-70 hover:opacity-100'}`}
        >
          <CreditCard className={`w-6 h-6 ${activeTab === 'payments' ? 'text-[#D32F2F]' : ''}`} />
          <span className="text-[10px] font-bold">Payments</span>
        </div>

        <div 
          onClick={() => setActiveTab('favorites')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'favorites' ? 'text-[#D32F2F]' : 'opacity-70 hover:opacity-100'}`}
        >
          <Heart className={`w-6 h-6 ${activeTab === 'favorites' ? 'fill-[#D32F2F]' : ''}`} />
          <span className="text-[10px] font-bold">{t.favorites}</span>
        </div>
        <div 
          onClick={() => setActiveTab('referrals')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'referrals' ? 'text-[#D32F2F]' : 'opacity-70 hover:opacity-100'}`}
        >
          <Users className={`w-6 h-6 ${activeTab === 'referrals' ? 'text-[#D32F2F]' : ''}`} />
          <span className="text-[10px] font-bold">Referrals</span>
        </div>
        <div 
          onClick={() => setActiveTab('tasks')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'tasks' ? 'text-[#D32F2F]' : 'opacity-70 hover:opacity-100'}`}
        >
          <ListTodo className={`w-6 h-6 ${activeTab === 'tasks' ? 'text-[#D32F2F]' : ''}`} />
          <span className="text-[10px] font-bold">Tasks</span>
        </div>
        {(userRole === 'admin' || userRole === 'sub-admin') && (
          <div 
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'admin' ? 'text-[#D32F2F]' : 'opacity-70 hover:opacity-100'}`}
          >
            <Settings className={`w-6 h-6 ${activeTab === 'admin' ? 'text-[#D32F2F]' : ''}`} />
            <span className="text-[10px] font-bold">Admin</span>
          </div>
        )}
      </nav>
      {/* Withdraw Modal */}
      <AnimatePresence>
        {showWithdrawModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowWithdrawModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-green-600 p-6 text-white text-center">
                <h2 className="text-2xl font-bold mb-1">Withdraw Money</h2>
                <p className="text-green-100 text-sm font-medium">Available Balance: ₹{walletBalance.toFixed(2)}</p>
              </div>
              <form onSubmit={handleWithdraw} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Amount to Withdraw (₹)</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    max={walletBalance}
                    placeholder="Enter amount"
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                    value={withdrawAmount}
                    onChange={e => setWithdrawAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Withdrawal Method</label>
                  <select 
                    required
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white"
                    value={withdrawMethod}
                    onChange={e => {
                      setWithdrawMethod(e.target.value);
                      setWithdrawDetails('');
                    }}
                  >
                    <option value="">Select Method</option>
                    <option value="bank">Direct Bank Account</option>
                    <option value="phonepe">PhonePe</option>
                    <option value="gpay">Google Pay</option>
                  </select>
                </div>
                
                {withdrawMethod === 'bank' && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Bank Account Details</label>
                    <textarea 
                      required
                      placeholder="Account Number, IFSC Code, Account Holder Name"
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none resize-none h-24"
                      value={withdrawDetails}
                      onChange={e => setWithdrawDetails(e.target.value)}
                    />
                  </div>
                )}

                {(withdrawMethod === 'phonepe' || withdrawMethod === 'gpay') && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">UPI ID / Mobile Number</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Enter UPI ID or Mobile Number"
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                      value={withdrawDetails}
                      onChange={e => setWithdrawDetails(e.target.value)}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!withdrawMethod || !withdrawAmount}
                  className="w-full py-3 bg-green-600 text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform disabled:opacity-50 disabled:active:scale-100"
                >
                  Submit Request
                </button>
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl active:scale-95 transition-transform"
                >
                  Cancel
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Modal */}
      <AnimatePresence>
        {showTaskModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowTaskModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-[#D32F2F] p-6 text-white text-center">
                <h2 className="text-2xl font-bold mb-1">Create New Task</h2>
                <p className="text-red-100 text-sm font-medium">Keep track of your city activities</p>
              </div>
              <form onSubmit={handleCreateTask} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Task Title</label>
                  <input 
                    type="text" 
                    required
                    placeholder="What needs to be done?"
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                    value={newTask.title}
                    onChange={e => setNewTask({...newTask, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Description (Optional)</label>
                  <textarea 
                    placeholder="Add more details..."
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none resize-none h-24"
                    value={newTask.description}
                    onChange={e => setNewTask({...newTask, description: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Due Date (Optional)</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="date" 
                      className="w-full p-3 pl-11 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none bg-white"
                      value={newTask.dueDate}
                      onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!newTask.title.trim()}
                  className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform disabled:opacity-50 disabled:active:scale-100"
                >
                  Create Task
                </button>
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl active:scale-95 transition-transform"
                >
                  Cancel
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCityBanner && (
          <>
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[201] bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm border border-gray-100">
              <p className="text-xs font-medium text-gray-600 text-center">City changed to {currentCity.name}</p>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xs aspect-[3/4] relative flex flex-col items-center justify-center overflow-hidden">
                {dbSettings.cityBannerImage ? (
                  <img 
                    src={dbSettings.cityBannerImage} 
                    alt={`Welcome to ${currentCity.name}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="p-6 text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to {currentCity.name}</h2>
                    <p className="text-gray-500">Discover the best services in your city.</p>
                  </div>
                )}
                {/* Countdown/Close button in bottom-right */}
                <div className="absolute bottom-4 right-4">
                  {!showBannerClose ? (
                    <span className="text-4xl font-bold text-[#D32F2F]">{bannerCountdown}</span>
                  ) : (
                    <button 
                      onClick={() => setShowCityBanner(false)} 
                      className="text-sm font-bold text-white bg-[#D32F2F] px-6 py-2 rounded-lg"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AppWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
