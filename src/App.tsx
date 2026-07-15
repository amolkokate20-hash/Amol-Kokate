/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { cn, triggerHaptic } from '../lib/utils';
import React, { useState, useEffect, useRef, Component, useMemo } from 'react';
import { auth, db, storage } from './firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, collection, addDoc, serverTimestamp, query, where, orderBy, getDocFromServer, arrayUnion, arrayRemove, Timestamp, increment } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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
  MoreVertical,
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
  VolumeX,
  Volume2,
  ThumbsUp,
  Play,
  Bookmark,
  Coffee,
  CreditCard,
  Mic2,
  Bell,
  Settings,
  Info,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Star,
  Shield,
  Flame,
  Ambulance,
  Droplet,
  Activity,
  Hospital,
  FlaskConical,
  Pill,
  Dumbbell,
  Leaf,
  Baby,
  Smile,
  Bone,
  School,
  Building2,
  BookOpen,
  Library,
  Hammer,
  UtensilsCrossed,
  CupSoda,
  Pizza,
  Cake,
  IceCream,
  Bed,
  Palmtree,
  Waves,
  Shirt,
  Smartphone,
  Footprints,
  Armchair,
  Car,
  Bike,
  Gem,
  Watch,
  QrCode,
  Crown,
  Sun,
  Moon,
  Users,
  Tv,
  Church,
  Flower2,
  Camera,
  Plug,
  Wind,
  Trash2,
  Bug,
  Building,
  Warehouse,
  Cpu,
  Rocket,
  Scale,
  Wallet,
  Receipt,
  FileText,
  Compass,
  BrickWall,
  Laptop,
  Bus,
  Package,
  Mail,
  PartyPopper,
  UserPlus,
  Newspaper,
  BarChart3,
  TriangleAlert,
  Gift,
  Info as InfoIcon,
  MessageSquare,
  ChevronDown,
  X,
  Send,
  Image as ImageIcon,
  Coins,
  ArrowRight,
  UserCheck,
  Scissors,
  Plane,
  Map,
  Gavel,
  ChevronUp,
  PlusCircle,
  MinusCircle,
  Trash,
  Edit2,
  Sparkles,
  ExternalLink,
  Download,
  Eye,
  EyeOff,
  Filter,
  RefreshCw,
  Check,
  Copy,
  CheckCircle,
  UtensilsCrossed as UtensilsIcon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AdminPanel from './components/AdminPanel';
import BusinessOwnerPanel from './components/BusinessOwnerPanel';
import BusinessRegistration from './components/BusinessRegistration';
import LoadingOverlay from './components/LoadingOverlay';
import SubcategoryOverlay from './components/SubcategoryOverlay';
import ServiceDetailsOverlay from './components/ServiceDetailsOverlay';
import ScannerOverlay from './components/ScannerOverlay';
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
  const errorMessage = error instanceof Error ? error.message : String(error);
  
  const errInfo = {
    error: errorMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path
  };
  
  console.error('Firestore Error:', errorMessage, errInfo);
  throw new Error(errorMessage);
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
    searchPlaceholder: 'Search services, shopping, doctors...',
    home: 'Home',
    orders: 'Orders',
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
    noOrders: 'No orders placed yet.',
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
    newServices: 'New Services',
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
    statusUpdates: 'Status',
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
    reels: 'Reels',
    trending: 'Trending',
    recent: 'Recent',
    noReels: 'No reels found.',
    watchEarn: 'Watch & Earn',
    points: 'Points',
    earnPoints: 'Earn points for watching',
    pointsEarned: 'Points Earned!',
    watchMore: 'Watch more to earn',
    primeOnly: 'Prime Only',
    more: 'More',
    less: 'Less',
    shopping: 'Shopping',
    mobile: 'Mobile',
    clothes: 'Clothes',
    footwear: 'Footwear',
    electronics: 'Electronics',
    groceries: 'Groceries',
    homeDecor: 'Home Decor',
  },
  mr: {
    appName: 'सिटी दोस्त',
    tagline: 'तुमचा स्थानिक सोबती',
    searchPlaceholder: 'सेवा, खरेदी, डॉक्टर शोधा...',
    home: 'मुख्यपृष्ठ',
    orders: 'ऑर्डर',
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
    more: 'अधिक',
    less: 'कमी',
    noOrders: 'अद्याप कोणतेही ऑर्डर दिलेले नाहीत.',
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
    newServices: 'नवीन सेवा',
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
    reels: 'रील्स',
    trending: 'ट्रेंडिंग',
    recent: 'अलीकडील',
    noReels: 'रील्स सापडले नाहीत.',
    watchEarn: 'पहा आणि कमवा',
    points: 'गुण',
    earnPoints: 'पाहण्यासाठी गुण मिळवा',
    pointsEarned: 'गुण मिळवले!',
    watchMore: 'अधिक मिळवण्यासाठी पहा',
    primeOnly: 'केवळ प्राईम',
    shopping: 'खरेदी',
    mobile: 'मोबाईल',
    clothes: 'कपडे',
    footwear: 'पादत्राणे',
    electronics: 'इलेक्ट्रॉनिक्स',
    groceries: 'किराणा',
    homeDecor: 'होम डेकोर',
  },
  hi: {
    appName: 'सिटी दोस्त',
    tagline: 'आपका स्थानीय साथी',
    searchPlaceholder: 'सेवाएं, खरीदारी, डॉक्टर खोजें...',
    home: 'होम',
    orders: 'ऑर्डर',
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
    more: 'अधिक',
    less: 'कम',
    noOrders: 'अभी तक कोई ऑर्डर नहीं दिया गया है।',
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
    newServices: 'नई सेवाएं',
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
    reels: 'रील्स',
    trending: 'ट्रेंडिंग',
    recent: 'हाल ही में',
    noReels: 'कोई रील्स नहीं मिले।',
    watchEarn: 'देखें और कमाएं',
    points: 'अंक',
    earnPoints: 'देखने के लिए अंक अर्जित करें',
    pointsEarned: 'अंक अर्जित किए!',
    watchMore: 'अधिक अर्जित करने के लिए देखें',
    primeOnly: 'केवल प्राइम',
    shopping: 'खरीदारी',
    mobile: 'मोबाइल',
    clothes: 'कपड़े',
    footwear: 'जूते',
    electronics: 'इलेक्ट्रॉनिक्स',
    groceries: 'किराना',
    homeDecor: 'होम डेकोर',
  }
};

const categories = [
  { 
    id: 'emergency', 
    label: 'Emergency', 
    icon: Siren,
    subcategories: [
      { label: 'Police', icon: Shield },
      { label: 'Fire Brigade', icon: Flame },
      { label: 'Ambulance', icon: Ambulance },
      { label: 'Blood Bank', icon: Droplet },
      { label: 'Disaster Management', icon: Activity }
    ]
  },
  { 
    id: 'health', 
    label: 'Health', 
    icon: HeartPulse,
    subcategories: [
      { label: 'Hospitals', icon: Hospital },
      { label: 'Diagnostic Centers', icon: FlaskConical },
      { label: 'Pharmacies', icon: Pill },
      { label: 'Yoga & Fitness', icon: Dumbbell },
      { label: 'Ayurveda', icon: Leaf }
    ]
  },
  { 
    id: 'doctors', 
    label: 'Doctors', 
    icon: Stethoscope,
    subcategories: [
      { label: 'General Physician', icon: User },
      { label: 'Pediatrician', icon: Baby },
      { label: 'Dentist', icon: Smile },
      { label: 'Cardiologist', icon: Activity },
      { label: 'Orthopedic', icon: Bone }
    ]
  },
  { 
    id: 'education', 
    label: 'Education', 
    icon: GraduationCap,
    subcategories: [
      { label: 'Schools', icon: School },
      { label: 'Colleges', icon: Building2 },
      { label: 'Coaching Classes', icon: BookOpen },
      { label: 'Libraries', icon: Library },
      { label: 'Vocational Training', icon: Hammer }
    ]
  },
  { 
    id: 'food', 
    label: 'Food Zone', 
    icon: Utensils,
    subcategories: [
      { label: 'Restaurants', icon: UtensilsCrossed },
      { label: 'Cafes', icon: CupSoda },
      { label: 'Fast Food', icon: Pizza },
      { label: 'Bakeries', icon: Cake },
      { label: 'Street Food', icon: IceCream }
    ]
  },
  {
    id: 'transportation',
    label: 'Transportation',
    icon: Car,
    subcategories: [
      { label: 'Taxi', icon: Car },
      { label: 'Bus', icon: Truck },
      { label: 'Train', icon: Landmark },
      { label: 'Auto Rickshaw', icon: Bike },
      { label: 'Rental', icon: Car },
      { label: 'Courier', icon: Truck }
    ]
  },
  {
    id: 'government',
    label: 'Government Services',
    icon: Landmark,
    subcategories: [
      { label: 'Municipality', icon: Building2 },
      { label: 'Post Office', icon: Building },
      { label: 'Police Station', icon: Shield },
      { label: 'Electricity Board', icon: Plug },
      { label: 'Water Board', icon: Droplets }
    ]
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: CreditCard,
    subcategories: [
      { label: 'Banks', icon: Building2 },
      { label: 'ATMs', icon: CreditCard },
      { label: 'Insurance', icon: ShieldCheck },
      { label: 'Investment', icon: Gem },
      { label: 'Tax Consultants', icon: Briefcase }
    ]
  },
  {
    id: 'shopping',
    label: 'Shopping',
    icon: ShoppingBag,
    subcategories: [
      { label: 'Mobile', icon: Smartphone },
      { label: 'Clothes', icon: Shirt },
      { label: 'Footwear', icon: Footprints },
      { label: 'Electronics', icon: Tv },
      { label: 'Groceries', icon: ShoppingBag },
      { label: 'Home Decor', icon: Armchair },
      { label: 'Furniture', icon: Armchair }
    ]
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    icon: Music,
    subcategories: [
      { label: 'Cinemas', icon: Tv },
      { label: 'Parks', icon: Palmtree },
      { label: 'Theaters', icon: Ticket },
      { label: 'Clubs', icon: Music },
      { label: 'Gaming Zones', icon: Gem }
    ]
  },
  {
    id: 'community',
    label: 'Community',
    icon: Users,
    subcategories: [
      { label: 'Community Halls', icon: Building2 },
      { label: 'NGOs', icon: Heart },
      { label: 'Religious Places', icon: Church },
      { label: 'Burial Grounds', icon: Flower2 },
      { label: 'Clubs', icon: Users }
    ]
  },
  { 
    id: 'hotels', 
    label: 'Hotels', 
    icon: Hotel,
    subcategories: [
      { label: 'Luxury Hotels', icon: Hotel },
      { label: 'Budget Hotels', icon: Bed },
      { label: 'Guest Houses', icon: Home },
      { label: 'Resorts', icon: Palmtree },
      { label: 'Lodging', icon: Waves }
    ]
  },
  { 
    id: 'showroom', 
    label: 'Showroom', 
    icon: ShoppingBag,
    subcategories: [
      { label: 'Car Showrooms', icon: Car },
      { label: 'Bike Showrooms', icon: Bike },
      { label: 'Jewelry', icon: Gem },
      { label: 'Watch Stores', icon: Watch },
      { label: 'Appliances', icon: Tv }
    ]
  },
  { 
    id: 'marriage', 
    label: 'Marriage', 
    icon: Heart,
    subcategories: [
      { label: 'Marriage Halls', icon: Church },
      { label: 'Decorators', icon: Flower2 },
      { label: 'Catering', icon: UtensilsCrossed },
      { label: 'Photography', icon: Camera },
      { label: 'Bridal Wear', icon: Shirt }
    ]
  },
  { 
    id: 'services', 
    label: 'Services', 
    icon: Wrench,
    subcategories: [
      { label: 'Plumbing', icon: Droplets },
      { label: 'Electrical', icon: Plug },
      { label: 'AC Repair', icon: Wind },
      { label: 'Cleaning', icon: Trash2 },
      { label: 'Pest Control', icon: Bug }
    ]
  },
  { 
    id: 'rent', 
    label: 'Rent', 
    icon: Key,
    subcategories: [
      { label: 'Apartments', icon: Home },
      { label: 'Commercial Shops', icon: Store },
      { label: 'Offices', icon: Building },
      { label: 'PG / Hostels', icon: Bed },
      { label: 'Warehouses', icon: Warehouse }
    ]
  },
  { 
    id: 'companies', 
    label: 'Companies', 
    icon: Factory,
    subcategories: [
      { label: 'IT Companies', icon: Cpu },
      { label: 'Manufacturing', icon: Factory },
      { label: 'Logistics', icon: Truck },
      { label: 'Real Estate', icon: Building2 },
      { label: 'Startups', icon: Rocket }
    ]
  },
  { 
    id: 'consultants', 
    label: 'Consultants', 
    icon: Users,
    subcategories: [
      { label: 'Legal Advice', icon: Scale },
      { label: 'Financial Planning', icon: Wallet },
      { label: 'Tax Consultants', icon: Receipt },
      { label: 'HR Services', icon: FileText },
      { label: 'Visa/Passport', icon: Globe }
    ]
  },
  { 
    id: 'construction', 
    label: 'Construction', 
    icon: HardHat,
    subcategories: [
      { label: 'Architects', icon: Compass },
      { label: 'Civil Engineers', icon: HardHat },
      { label: 'Interior Design', icon: Armchair },
      { label: 'Building Materials', icon: BrickWall },
      { label: 'Contractors', icon: Hammer }
    ]
  },
  { 
    id: 'job', 
    label: 'Job', 
    icon: Briefcase,
    subcategories: [
      { label: 'Full-time Jobs', icon: Briefcase },
      { label: 'Part-time Jobs', icon: Clock },
      { label: 'Work from Home', icon: Home },
      { label: 'Freelance', icon: Laptop },
      { label: 'Internships', icon: InfoIcon }
    ]
  },
  { 
    id: 'transports', 
    label: 'Transports', 
    icon: Truck,
    subcategories: [
      { label: 'Cabs/Taxis', icon: Car },
      { label: 'Bus Services', icon: Bus },
      { label: 'Packers & Movers', icon: Package },
      { label: 'Vehicle Rentals', icon: Key },
      { label: 'Couriers', icon: Truck }
    ]
  },
  { 
    id: 'gov', 
    label: 'Govt/Bank', 
    icon: Landmark,
    subcategories: [
      { label: 'Municipal Office', icon: Landmark },
      { label: 'Post Office', icon: Mail },
      { label: 'Public Banks', icon: Landmark },
      { label: 'Private Banks', icon: Landmark },
      { label: 'Aadhaar Centers', icon: User }
    ]
  },
  { 
    id: 'events', 
    label: 'Events', 
    icon: Calendar,
    subcategories: [
      { label: 'Music Concerts', icon: Music },
      { label: 'Workshops', icon: BookOpen },
      { label: 'Sports Events', icon: Trophy },
      { label: 'Festivals', icon: PartyPopper },
      { label: 'Business Seminars', icon: Users }
    ]
  },
  { 
    id: 'vote', 
    label: 'Vote', 
    icon: Vote,
    subcategories: [
      { label: 'Voter Registration', icon: UserPlus },
      { label: 'Polling Booths', icon: MapPin },
      { label: 'Candidate Info', icon: Info },
      { label: 'Election News', icon: Newspaper },
      { label: 'Results', icon: BarChart3 }
    ]
  },
  {
    id: 'updates',
    label: 'Updates',
    icon: TriangleAlert,
    subcategories: [
      { label: 'General Updates', icon: TriangleAlert },
      { label: 'New Features', icon: Rocket },
      { label: 'Maintenance', icon: Wrench }
    ]
  }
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

class ErrorBoundary extends Component<any, any> {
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

const ReelVideo = ({ reel, isActive, isMuted }: { reel: any, isActive: boolean, isMuted: boolean }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          if (error.name !== 'AbortError') {
            console.log('Video play failed:', error);
          }
        });
      }
    } else {
      video.pause();
    }
  }, [isActive]);

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        src={reel.videoUrl}
        className="h-full w-full object-cover rounded-3xl"
        loop
        playsInline
        muted={isMuted}
        onError={(e) => {
          console.error("Video error:", e);
          const target = e.target as HTMLVideoElement;
          if (target.error) {
            console.error("Video error details:", target.error.code, target.error.message);
          }
        }}
      />
      {!isActive && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
          <Play className="w-16 h-16 text-white/50" />
        </div>
      )}
    </div>
  );
};

function App() {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [loadingStates, setLoadingStates] = useState({ categories: true, banners: true, settings: true });
  const [dbCategories, setDbCategories] = useState<any[]>([]);
  const [dbBanners, setDbBanners] = useState<any[]>([]);
  const [dbSettings, setDbSettings] = useState<any>({});

  useEffect(() => {
    const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      if (!snapshot.empty) {
        setDbCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
      setLoadingStates(prev => ({ ...prev, categories: false }));
    });

    const unsubBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
      if (!snapshot.empty) {
        setDbBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
      setLoadingStates(prev => ({ ...prev, banners: false }));
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        setDbSettings(doc.data());
      }
      setLoadingStates(prev => ({ ...prev, settings: false }));
    });

    return () => {
      unsubCategories();
      unsubBanners();
      unsubSettings();
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isHapticsEnabled, setIsHapticsEnabled] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [advancedFilters, setAdvancedFilters] = useState({ rating: 0, distance: 5 });
  const [selectedCategory, setSelectedCategory] = useState<typeof activeCategories[0] | null>(null);

  useEffect(() => {
    (window as any).hapticsEnabled = isHapticsEnabled;
  }, [isHapticsEnabled]);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [selectedReel, setSelectedReel] = useState<any | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<any | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [filterVerified, setFilterVerified] = useState(false);
  const [sortByRating, setSortByRating] = useState(false);
  const [services, setServices] = useState([
    {
      id: 's1',
      userId: 'u1',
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
      isPro: true,
      images: [
        'https://picsum.photos/seed/hosp1/800/600',
        'https://picsum.photos/seed/hosp2/800/600',
        'https://picsum.photos/seed/hosp3/800/600',
        'https://picsum.photos/seed/hosp4/800/600',
        'https://picsum.photos/seed/hosp5/800/600',
        'https://picsum.photos/seed/hosp6/800/600',
        'https://picsum.photos/seed/hosp7/800/600',
        'https://picsum.photos/seed/hosp8/800/600'
      ],
      cityId: 'pcmc',
      reviews: [
        { id: 1, user: 'Rahul S.', rating: 5, comment: 'Excellent service and very professional doctors.', date: '2 days ago' },
        { id: 2, user: 'Priya M.', rating: 4, comment: 'Good facilities, but waiting time can be long.', date: '1 week ago' }
      ],
      statusUpdates: [
        { id: 1, type: 'video', content: 'Check out our new facility!', mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-medical-team-walking-in-a-hospital-corridor-40156-large.mp4', date: '2 hours ago', timestamp: Date.now() - 7200000, category: 'News' },
        { id: 2, type: 'image', content: 'New specialized cardiac unit now operational!', mediaUrl: 'https://picsum.photos/seed/hosp1/800/1200', date: '1 day ago', timestamp: Date.now() - 86400000, category: 'Alerts' },
        { id: 3, type: 'text', content: 'Free health checkup camp this Sunday.', date: '4 days ago', timestamp: Date.now() - 345600000, category: 'Offers' }
      ],
      followers: [
        { id: 'u1', name: 'Rahul S.', avatar: 'https://i.pravatar.cc/150?u=u1' },
        { id: 'u2', name: 'Priya M.', avatar: 'https://i.pravatar.cc/150?u=u2' },
        { id: 'u3', name: 'Amit K.', avatar: 'https://i.pravatar.cc/150?u=u3' }
      ]
    },
    {
      id: 's2',
      userId: 'u2',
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
        { id: 1, type: 'image', content: 'Now offering online consultations.', mediaUrl: 'https://picsum.photos/seed/clinic1/800/1200', date: '2 days ago', timestamp: Date.now() - 172800000, category: 'News' }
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
      categoryId: 'shopping',
      subcategoryId: 'Grocery',
      verified: false,
      cityId: 'pcmc',
      reviews: [],
      statusUpdates: [
        { id: 1, type: 'image', content: 'Fresh stock of organic grains available!', mediaUrl: 'https://picsum.photos/seed/store1/800/1200', date: '5 hours ago', timestamp: Date.now() - 18000000, category: 'News' }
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
      categoryId: 'shopping',
      subcategoryId: 'Clothing',
      verified: true,
      isPro: true,
      images: [
        'https://picsum.photos/seed/mall1/800/600',
        'https://picsum.photos/seed/mall2/800/600',
        'https://picsum.photos/seed/mall3/800/600',
        'https://picsum.photos/seed/mall4/800/600',
        'https://picsum.photos/seed/mall5/800/600',
        'https://picsum.photos/seed/mall6/800/600',
        'https://picsum.photos/seed/mall7/800/600',
        'https://picsum.photos/seed/mall8/800/600'
      ],
      cityId: 'pune',
      reviews: [
        { id: 1, user: 'Sneha P.', rating: 5, comment: 'Best local food in the area!', date: '5 days ago' }
      ],
      statusUpdates: [
        { id: 1, type: 'image', content: 'End of season sale: Up to 50% off!', mediaUrl: 'https://picsum.photos/seed/mall1/800/1200', date: '1 hour ago', timestamp: Date.now() - 3600000, category: 'Offers' }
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
      verified: true,
      isPro: true,
      images: [
        'https://picsum.photos/seed/hotel1/800/600',
        'https://picsum.photos/seed/hotel2/800/600',
        'https://picsum.photos/seed/hotel3/800/600',
        'https://picsum.photos/seed/hotel4/800/600',
        'https://picsum.photos/seed/hotel5/800/600',
        'https://picsum.photos/seed/hotel6/800/600',
        'https://picsum.photos/seed/hotel7/800/600',
        'https://picsum.photos/seed/hotel8/800/600'
      ],
      cityId: 'mumbai',
      rooms: [
        { id: 'r1', name: 'Deluxe Sea View', price: 8500, image: 'https://picsum.photos/seed/room1/400/300', description: 'Spacious room with a breathtaking view of the Arabian Sea.' },
        { id: 'r2', name: 'Executive Suite', price: 12500, image: 'https://picsum.photos/seed/room2/400/300', description: 'Luxury suite with premium amenities and separate living area.' },
        { id: 'r3', name: 'Presidential Suite', price: 25000, image: 'https://picsum.photos/seed/room3/400/300', description: 'The ultimate luxury experience with panoramic views.' }
      ],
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
        { id: 1, type: 'text', content: 'Admissions open for the academic year 2026-2027.', date: '2 days ago', timestamp: Date.now() - 172800000, category: 'Alerts' }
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
      name: 'Mobile World',
      address: 'Shop No. 12, City Center, PCMC',
      phone: '+91 20 9876 5432',
      whatsapp: '919876543217',
      location: 'https://maps.google.com',
      hours: '10:00 AM - 09:00 PM',
      rating: 4.8,
      type: 'business',
      categoryId: 'shopping',
      subcategoryId: 'Mobile',
      verified: true,
      isPro: true,
      cityId: 'pcmc',
      products: [
        { id: 'p1', name: 'iPhone 15 Pro', price: 129900, image: 'https://picsum.photos/seed/iphone15/400/300', description: 'Titanium design, A17 Pro chip, and advanced camera system.' },
        { id: 'p2', name: 'Samsung Galaxy S24 Ultra', price: 119999, image: 'https://picsum.photos/seed/s24/400/300', description: 'AI-powered features, 200MP camera, and built-in S Pen.' },
        { id: 'p3', name: 'Google Pixel 8 Pro', price: 99999, image: 'https://picsum.photos/seed/pixel8/400/300', description: 'The best of Google AI, advanced camera, and 7 years of updates.' }
      ],
      images: ['https://picsum.photos/seed/mobile1/800/600'],
      reviews: []
    },
    {
      id: 's9',
      name: 'Fashion Hub',
      address: 'MG Road, Pune',
      phone: '+91 20 1122 3344',
      whatsapp: '919876543218',
      location: 'https://maps.google.com',
      hours: '10:30 AM - 09:30 PM',
      rating: 4.5,
      type: 'business',
      categoryId: 'shopping',
      subcategoryId: 'Clothes',
      verified: true,
      cityId: 'pune',
      images: ['https://picsum.photos/seed/clothes1/800/600'],
      reviews: []
    },
    {
      id: 's10',
      name: 'Step Up Footwear',
      address: 'Link Road, Chinchwad',
      phone: '+91 20 5566 7788',
      whatsapp: '919876543219',
      location: 'https://maps.google.com',
      hours: '10:00 AM - 09:00 PM',
      rating: 4.2,
      type: 'business',
      categoryId: 'shopping',
      subcategoryId: 'Footwear',
      verified: false,
      cityId: 'pcmc',
      images: ['https://picsum.photos/seed/shoes1/800/600'],
      reviews: []
    },
    {
      id: 's11',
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
      isPro: true,
      images: [
        'https://picsum.photos/seed/coach1/800/600',
        'https://picsum.photos/seed/coach2/800/600',
        'https://picsum.photos/seed/coach3/800/600',
        'https://picsum.photos/seed/coach4/800/600',
        'https://picsum.photos/seed/coach5/800/600',
        'https://picsum.photos/seed/coach6/800/600',
        'https://picsum.photos/seed/coach7/800/600',
        'https://picsum.photos/seed/coach8/800/600'
      ],
      cityId: 'pcmc',
      courses: [
        { name: 'JEE Main & Advanced Prep', duration: '2 Years', fee: '₹85,000/year' },
        { name: 'NEET Medical Entrance Prep', duration: '2 Years', fee: '₹90,000/year' },
        { name: 'MHT-CET Crash Course', duration: '3 Months', fee: '₹25,000' }
      ],
      reviews: [],
      statusUpdates: [
        { id: 1, type: 'image', content: 'Congratulations to our top scorers in JEE Mains!', mediaUrl: 'https://picsum.photos/seed/coaching1/800/1200', date: '3 days ago', timestamp: Date.now() - 259200000, category: 'News' }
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
      businessId: 's1', // Linked to City Care Hospital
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
      businessId: 's5', // Linked to Mumbai Marine Drive Hotel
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
    },
    {
      id: 'e4',
      name: 'Career Guidance Workshop',
      address: 'Success Coaching Center, Akurdi',
      date: 'Nov 05, 2026',
      time: '10:00 AM',
      location: 'https://maps.google.com',
      ticketUrl: 'https://example.com/rsvp',
      rating: 4.9,
      type: 'event',
      categoryId: 'events',
      subcategoryId: 'Business Seminars',
      category: 'Education',
      cityId: 'pcmc',
      businessId: 's8', // Linked to Success Coaching Center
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

  useEffect(() => {
    if (showCityBanner && bannerCountdown > 0) {
      const timer = setTimeout(() => setBannerCountdown(bannerCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (showCityBanner && bannerCountdown === 0) {
      setShowCityBanner(false);
    }
  }, [showCityBanner, bannerCountdown]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [userId, setUserId] = useState<string>('');

  const [isPrime, setIsPrime] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [showPrimeModal, setShowPrimeModal] = useState(false);
  const [showBusinessRegistrationModal, setShowBusinessRegistrationModal] = useState(false);
  const [showWhatsAppChannel, setShowWhatsAppChannel] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showChangeBannerModal, setShowChangeBannerModal] = useState(false);
  const [newBannerUrl, setNewBannerUrl] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutItem, setCheckoutItem] = useState<any>(null);
  const [checkoutType, setCheckoutType] = useState<'room' | 'product' | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [recentCalls, setRecentCalls] = useState<any[]>([]);
  
  const logInteraction = async (businessId: string, businessName: string, businessMobile: string, type: 'call' | 'message') => {
    if (!auth.currentUser) return;
    try {
      await addDoc(collection(db, 'recentCalls'), {
        userId: auth.currentUser.uid,
        businessId,
        businessName,
        businessMobile,
        type,
        status: 'New',
        notes: '',
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error logging interaction:", error);
    }
  };

  const updateLead = async (callId: string, updates: any) => {
    try {
      await updateDoc(doc(db, 'recentCalls', callId), updates);
    } catch (error) {
      console.error("Error updating lead:", error);
    }
  };

  useEffect(() => {
    if (!auth.currentUser) return;
    const callsQuery = query(collection(db, 'recentCalls'), where('userId', '==', auth.currentUser.uid), orderBy('createdAt', 'desc'));
    const unsubCalls = onSnapshot(callsQuery, (snapshot) => {
      const callsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentCalls(callsData);
    });
    return () => unsubCalls();
  }, [auth.currentUser]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedPostType, setSelectedPostType] = useState('');
  const [postCategory, setPostCategory] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [postSubcategory, setPostSubcategory] = useState('');
  const [postType, setPostType] = useState('');
  const [postMediaType, setPostMediaType] = useState<'image' | 'video' | 'text'>('text');
  const [postStatusCategory, setPostStatusCategory] = useState('News');
  const [postContent, setPostContent] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postTags, setPostTags] = useState('');
  const [postScheduleDate, setPostScheduleDate] = useState('');
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [postMediaFile, setPostMediaFile] = useState<File | null>(null);
  const [toast, setToast] = useState<{message: string, amount: number} | null>(null);
  const [viewedStatuses, setViewedStatuses] = useState<string[]>([]);
  const [reviewedServices, setReviewedServices] = useState<string[]>([]);
  const [statusWatchTime, setStatusWatchTime] = useState(0);
  const [lastTap, setLastTap] = useState<{id: string, time: number} | null>(null);

  const handleShareContact = (service: any) => {
    const text = `*${service.name}*\n📍 ${service.address}\n📞 ${service.phone || 'N/A'}\n💬 WhatsApp: https://wa.me/${service.whatsapp || ''}\n🗺️ Location: ${service.location || 'N/A'}\n\nShared via City Dost App`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      setToast({ message: 'Notifications enabled!', amount: 0 });
    } else {
      setToast({ message: 'Notification permission denied', amount: 0 });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const showLocalNotification = (title: string, options?: NotificationOptions) => {
    if (notificationPermission === 'granted') {
      new Notification(title, options);
    }
  };

  const handleServiceClick = (service: any) => {
    const now = Date.now();
    if (lastTap && lastTap.id === service.id && (now - lastTap.time) < 300) {
      // Double tap detected
      toggleFavorite(null, service.id);
      setToast({ message: 'Added to favorites!', amount: 0 });
      setTimeout(() => setToast(null), 2000);
      setLastTap(null);
    } else {
      setLastTap({ id: service.id, time: now });
      setSelectedService(service);
    }
  };

  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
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
  const [reels, setReels] = useState<any[]>([
    {
      id: 'r1',
      userId: 's1',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-medical-worker-in-a-protective-suit-4831-large.mp4',
      caption: 'Stay Safe, Stay Healthy! 🏥',
      description: 'Our dedicated medical staff is working 24/7 to keep you safe.',
      tags: ['health', 'safety', 'hospital'],
      category: 'health',
      likes: [],
      comments: 0,
      createdAt: { seconds: Date.now() / 1000 - 3600, nanoseconds: 0 }
    },
    {
      id: 'r2',
      userId: 's4',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-pouring-a-glass-of-cola-with-ice-4299-large.mp4',
      caption: 'Refreshing Summer Drinks! 🥤',
      description: 'Try our new range of refreshing beverages today.',
      tags: ['food', 'drinks', 'summer'],
      category: 'food',
      likes: [],
      comments: 0,
      createdAt: { seconds: Date.now() / 1000 - 7200, nanoseconds: 0 }
    },
    {
      id: 'r3',
      userId: 's11',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-crowd-at-a-concert-with-lights-and-smoke-4171-large.mp4',
      caption: 'Live Concert Highlights! 🎸',
      description: 'What an amazing night at the PCMC Music Festival.',
      tags: ['events', 'music', 'concert'],
      category: 'events',
      likes: [],
      comments: 0,
      createdAt: { seconds: Date.now() / 1000 - 10800, nanoseconds: 0 }
    }
  ]);
  const [showReelSearch, setShowReelSearch] = useState(false);
  const [reelSearchQuery, setReelSearchQuery] = useState('');
  const [reelCategoryFilter, setReelCategoryFilter] = useState('');
  const [reelSortBy, setReelSortBy] = useState<'recent' | 'trending'>('recent');

  const uploadMedia = async (file: File, folder: string) => {
    const storageRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  };

  const filteredReels = useMemo(() => {
    let result = [...reels];
    
    if (reelCategoryFilter) {
      result = result.filter(r => r.category === reelCategoryFilter || r.subcategory === reelCategoryFilter);
    }
    
    if (reelSearchQuery) {
      const query = reelSearchQuery.toLowerCase();
      result = result.filter(r => 
        (r.caption?.toLowerCase() || '').includes(query) ||
        (r.description?.toLowerCase() || '').includes(query) ||
        (r.tags && r.tags.some((tag: string) => (tag?.toLowerCase() || '').includes(query)))
      );
    }
    
    if (reelSortBy === 'trending') {
      result.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    } else {
      result.sort((a, b) => {
        const dateA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const dateB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return dateB - dateA;
      });
    }
    
    return result;
  }, [reels, reelSearchQuery, reelCategoryFilter, reelSortBy]);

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
  const [showBusinessProfile, setShowBusinessProfile] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusData, setStatusData] = useState({
    category: '',
    subcategory: '',
    type: 'text' as 'text' | 'image' | 'video',
    content: '',
    media: null as File | null,
    mediaUrl: ''
  });
  const [isPostingStatus, setIsPostingStatus] = useState(false);
  const [mobileNumber, setMobileNumber] = useState('');
  const [verificationId, setVerificationId] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editMobile, setEditMobile] = useState('');
  
  const [businessData, setBusinessData] = useState<any>({
    name: '',
    email: '',
    address: '',
    location: '',
    whatsapp: '',
    instagram: '',
    mobile: ''
  });
  const [business, setBusiness] = useState<any>(null);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<any>({ emergency: true, events: true, general: true });
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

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

    // Listen for push notifications
    const notificationsQuery = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), where('createdAt', '>', Timestamp.now()));
    const unsubscribeNotifications = onSnapshot(notificationsQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          showLocalNotification(data.title, {
            body: data.message,
            icon: '/favicon.ico'
          });
          setNotifications(prev => [{ id: change.doc.id, ...data, read: false } as any, ...prev]);
        }
      });
    });

    return () => {
      unsubscribe();
      unsubscribeNotifications();
    };
  }, []);

  useEffect(() => {
    if (!isAuthReady) return;
    if (user) {
      const userPath = `users/${user.uid}`;
      const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserData(data);
          setIsPrime(data.isPrime || false);
          setWalletBalance(data.walletBalance || 0);
          setFavorites(data.favorites || []);
          setFollowedBusinesses(data.followedBusinesses || []);
          setViewedStatuses(data.viewedStatuses || []);
          setReviewedServices(data.reviewedServices || []);
          setSavedReels(data.savedReels || []);
          setSavedStatuses(data.savedStatuses || []);
          setViewedReels(data.viewedReels || []);
          setReelPoints(data.reelPoints || 0);
          setViewedReelsPoints(data.viewedReelsPoints || {});
          setUserId(data.displayId || '');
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
          const displayId = 'CD' + (Math.floor(Math.random() * 90000) + 10000);
          setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            displayId: displayId,
            email: user.email || `user_${user.uid}@example.com`,
            displayName: user.displayName || 'User',
            photoURL: user.photoURL || '',
            isPrime: false,
            walletBalance: 0,
            favorites: [],
            followedBusinesses: [],
            viewedStatuses: [],
            reviewedServices: [],
            savedReels: [],
            savedStatuses: [],
            viewedReels: [],
            reelPoints: 0,
            viewedReelsPoints: {},
            preferences: { emergency: true, events: true, general: true },
            kycStatus: 'none',
            kycDetails: null,
            role: 'user',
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

      const unsubscribeBusiness = onSnapshot(doc(db, 'businesses', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          setBusiness(docSnap.data());
        } else {
          setBusiness(null);
        }
      }, (err) => handleFirestoreError(err, OperationType.GET, `businesses/${user.uid}`));

      // Fetch Reels
      const reelsQuery = query(collection(db, 'reels'), orderBy('createdAt', 'desc'));
      const unsubscribeReels = onSnapshot(reelsQuery, (snapshot) => {
        setReels(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, (err) => handleFirestoreError(err, OperationType.LIST, 'reels'));

      // Fetch Orders
      const ordersPath = 'orders';
      const ordersQuery = query(
        collection(db, 'orders'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
        const ordersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setOrders(ordersData);
      }, (err) => handleFirestoreError(err, OperationType.LIST, ordersPath));
      
      return () => {
        unsubscribe();
        unsubscribeEarnings();
        unsubscribeWithdrawals();
        unsubscribeBusiness();
        unsubscribeReels();
        unsubscribeOrders();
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

  useEffect(() => {
    if (userRole === 'admin') {
      setActiveTab('admin');
    }
  }, [userRole]);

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

  const [mobileError, setMobileError] = useState('');
  const [businessMobileError, setBusinessMobileError] = useState('');
  const [profileMobileError, setProfileMobileError] = useState('');

  const validatePhoneNumber = (phone: string) => {
    // Regex for +91 followed by 10 digits, optional space after +91
    const phoneRegex = /^\+91\s?\d{10}$/;
    return phoneRegex.test(phone);
  };

  const handleMobileLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMobileError('');
    
    if (!validatePhoneNumber(mobileNumber)) {
      setMobileError('Please enter a valid mobile number in format +91 XXXXXXXXXX');
      return;
    }

    try {
      // Clear existing verifier if it exists
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
      }
      
      const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
      (window as any).recaptchaVerifier = recaptchaVerifier;
      
      // Ensure no spaces for the actual API call
      const formattedNumber = mobileNumber.replace(/\s/g, '');
      const result = await signInWithPhoneNumber(auth, formattedNumber, recaptchaVerifier);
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
    setProfileMobileError('');
    
    if (editMobile && !validatePhoneNumber(editMobile)) {
      setProfileMobileError('Please enter a valid mobile number in format +91 XXXXXXXXXX');
      return;
    }

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: editDisplayName || user.displayName || '',
        email: editEmail || user.email || '',
        mobileNumber: (editMobile ? editMobile.replace(/\s/g, '') : user.phoneNumber) || '',
        updatedAt: serverTimestamp()
      });
      setToast({ message: 'Profile updated successfully!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowProfile(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      setToast({ message: 'Failed to update profile', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const upgradeToPrime = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { isPrime: true });
      setUserData(prev => ({ ...prev, isPrime: true }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleUpdateBusinessProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusinessMobileError('');
    
    if (businessData.mobile && !validatePhoneNumber(businessData.mobile)) {
      setBusinessMobileError('Please enter a valid mobile number in format +91 XXXXXXXXXX');
      return;
    }
    
    if (businessData.whatsapp && !validatePhoneNumber(businessData.whatsapp)) {
      setBusinessMobileError('Please enter a valid WhatsApp number in format +91 XXXXXXXXXX');
      return;
    }

    try {
      await setDoc(doc(db, 'businesses', user.uid), {
        ...businessData,
        mobile: businessData.mobile ? businessData.mobile.replace(/\s/g, '') : '',
        whatsapp: businessData.whatsapp ? businessData.whatsapp.replace(/\s/g, '') : '',
        ownerId: user.uid,
        updatedAt: serverTimestamp()
      }, { merge: true });
      setToast({ message: 'Business profile updated!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowBusinessProfile(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `businesses/${user.uid}`);
      setToast({ message: 'Failed to update business profile', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handlePostStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!isPrime) {
      setToast({ message: 'Only Prime members can create posts.', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    if (!statusData.category || !statusData.subcategory || !statusData.content) {
      setToast({ message: 'Please fill all required fields', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    setIsPostingStatus(true);
    try {
      // In a real app, we would upload media to Storage here
      // For now, we'll use a placeholder URL if media is selected
      let finalMediaUrl = '';
      if (statusData.media) {
        finalMediaUrl = `https://picsum.photos/seed/${Math.random()}/800/600`;
      }

      await addDoc(collection(db, 'statuses'), {
        userId: user.uid,
        category: statusData.category,
        subcategory: statusData.subcategory,
        type: statusData.type,
        content: statusData.content,
        mediaUrl: finalMediaUrl,
        likes: [],
        createdAt: serverTimestamp()
      }).catch(err => handleFirestoreError(err, OperationType.CREATE, 'statuses'));

      setToast({ message: 'Status posted successfully!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowStatusModal(false);
      setStatusData({
        category: '',
        subcategory: '',
        type: 'text',
        content: '',
        media: null,
        mediaUrl: ''
      });
    } catch (error: any) {
      console.error("Error posting status:", error);
      let errorMessage = 'Failed to post status';
      try {
        const errInfo = JSON.parse(error.message);
        if (errInfo.error && errInfo.error.includes('Missing or insufficient permissions')) {
          errorMessage = 'Permission denied. Please ensure you are a Prime member.';
        } else if (errInfo.error) {
          errorMessage = `Error: ${errInfo.error}`;
        }
      } catch (e) {
        if (error.message && error.message.includes('Missing or insufficient permissions')) {
          errorMessage = 'Permission denied. Please ensure you are a Prime member.';
        }
      }
      setToast({ message: errorMessage, amount: 0 });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setIsPostingStatus(false);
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
        walletBalance: increment(-amount),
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


  const handleCloseStatus = async () => {
    if (selectedStatus && user) {
      const statusId = selectedStatus.update.id;
      if (!viewedStatuses.includes(statusId)) {
        if (statusWatchTime >= 85) {
          addEarnings(1, t.earnViews, 'status');
          setViewedStatuses(prev => [...prev, statusId]);
          try {
            await updateDoc(doc(db, 'users', user.uid), {
              viewedStatuses: arrayUnion(statusId),
              updatedAt: serverTimestamp()
            });
          } catch (err) {
            console.error('Error updating viewed statuses:', err);
          }
        } else if (statusWatchTime >= 20) {
          addEarnings(0.15, t.earnViews, 'status');
          setViewedStatuses(prev => [...prev, statusId]);
          try {
            await updateDoc(doc(db, 'users', user.uid), {
              viewedStatuses: arrayUnion(statusId),
              updatedAt: serverTimestamp()
            });
          } catch (err) {
            console.error('Error updating viewed statuses:', err);
          }
        }
      }
    }
    setSelectedStatus(null);
  };

  const addReelPoints = async (amount: number, reelId: string) => {
    if (!isPrime || !user) return;
    
    try {
      const userRef = doc(db, 'users', user.uid);
      const currentPoints = viewedReelsPoints[reelId] || 0;
      
      if (currentPoints >= 5) return; // Max 5 points per reel

      await updateDoc(userRef, {
        reelPoints: increment(amount),
        [`viewedReelsPoints.${reelId}`]: increment(amount),
        updatedAt: serverTimestamp()
      });

      setToast({ message: `${amount} ${t.pointsEarned}`, amount: 0 });
      setTimeout(() => setToast(null), 2000);
    } catch (err) {
      console.error('Error adding reel points:', err);
    }
  };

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
          walletBalance: increment(amount),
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

  const handleCityChange = (city: any) => {
    setCurrentCity(city);
    setShowCityPicker(false);
    setShowCityBanner(true);
    setBannerCountdown(4);
    setShowBannerClose(false);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSelectedService(null);
  };

  const t = translations[currentLang];
  const activeTicker = dbSettings.tickerText || t.ticker;

  useEffect(() => {
    localStorage.setItem('city-dost-city', JSON.stringify(currentCity));
  }, [currentCity]);

  useEffect(() => {
    localStorage.setItem('city-dost-lang', currentLang);
  }, [currentLang]);

  const activeCategories = dbCategories.length > 0 ? dbCategories : categories;
  const activeBanners = (dbBanners.length > 0 ? dbBanners : banners).filter(b => {
    if (!b.serviceId) return true;
    const service = services.find(s => s.id === b.serviceId);
    return service ? service.cityId === currentCity.id : true;
  });
  const isAppLoading = loadingStates.categories || loadingStates.banners || loadingStates.settings;

  const [followedBusinesses, setFollowedBusinesses] = useState<string[]>([]);
  const [savedReels, setSavedReels] = useState<string[]>([]);
  const [savedStatuses, setSavedStatuses] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'home' | 'orders' | 'following' | 'status' | 'payments' | 'referrals' | 'admin' | 'reels' | 'business-registration' | 'owner-panel'>('home');
  const [viewedReels, setViewedReels] = useState<string[]>([]);
  const [reelPoints, setReelPoints] = useState(0);
  const [viewedReelsPoints, setViewedReelsPoints] = useState<Record<string, number>>({});
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [reelWatchTime, setReelWatchTime] = useState(0);
  const [sessionReelPoints, setSessionReelPoints] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [reelLastTap, setReelLastTap] = useState(0);
  const [showHeart, setShowHeart] = useState<{ x: number, y: number } | null>(null);

  useEffect(() => {
    setActiveReelIndex(0);
    setReelWatchTime(0);
    setSessionReelPoints(0);
  }, [reelSearchQuery, reelCategoryFilter, reelSortBy]);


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

  useEffect(() => {
    let interval: any;
    if (activeTab === 'reels' && filteredReels.length > 0) {
      interval = setInterval(() => {
        setReelWatchTime(prev => prev + 1);
      }, 1000);
    } else {
      setReelWatchTime(0);
    }
    return () => clearInterval(interval);
  }, [activeTab, activeReelIndex, filteredReels.length]);

  useEffect(() => {
    if (activeTab === 'reels' && filteredReels[activeReelIndex] && user) {
      const reelId = filteredReels[activeReelIndex].id;
      if (isPrime) {
        const currentPoints = viewedReelsPoints[reelId] || 0;
        const potentialPoints = Math.floor(reelWatchTime / 15);
        
        // Award point if we've reached a new 15s threshold and haven't awarded it in this session
        // AND we haven't reached the 5 point limit for this reel
        if (potentialPoints > sessionReelPoints && (currentPoints + (potentialPoints - sessionReelPoints)) <= 5) {
          const pointsToAward = potentialPoints - sessionReelPoints;
          addReelPoints(pointsToAward, reelId);
          setSessionReelPoints(potentialPoints);
          
          if (!viewedReels.includes(reelId)) {
            setViewedReels(prev => [...prev, reelId]);
            updateDoc(doc(db, 'users', user.uid), {
              viewedReels: arrayUnion(reelId),
              updatedAt: serverTimestamp()
            }).catch(err => console.error('Error updating viewed reels:', err));
          }
        }
      }
    }
  }, [reelWatchTime, activeReelIndex, activeTab, filteredReels, viewedReels, isPrime, user, sessionReelPoints, viewedReelsPoints]);

  const handleLikeReel = async (reel: any) => {
    if (!user) {
      setToast({ message: 'Please login to like reels', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    try {
      const reelRef = doc(db, 'reels', reel.id);
      const hasLiked = reel.likes?.includes(user.uid);
      
      if (hasLiked) {
        await updateDoc(reelRef, {
          likes: arrayRemove(user.uid)
        });
      } else {
        await updateDoc(reelRef, {
          likes: arrayUnion(user.uid)
        });
      }
    } catch (error) {
      console.error("Error liking reel:", error);
    }
  };

  const handleLikeStatus = async (update: any) => {
    if (!user) {
      setToast({ message: 'Please login to like updates', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    triggerHaptic();
    // For now, since statuses are mostly hardcoded, we'll just show a toast
    // If it's a dynamic status (has a userId), we could update Firestore
    if (update.userId) {
      try {
        const statusRef = doc(db, 'statuses', update.id);
        const hasLiked = update.likes?.includes(user.uid);
        if (hasLiked) {
          await updateDoc(statusRef, { likes: arrayRemove(user.uid) });
        } else {
          await updateDoc(statusRef, { likes: arrayUnion(user.uid) });
        }
      } catch (error) {
        console.error("Error liking status:", error);
      }
    } else {
      setToast({ message: 'Liked!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleShareReel = async (reel: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'City Dost Reel',
          text: reel.caption || 'Check out this reel on City Dost!',
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      setToast({ message: 'Link copied to clipboard!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleSaveReel = async (reel: any) => {
    if (!user) {
      setToast({ message: 'Please login to save reels', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    try {
      const userRef = doc(db, 'users', user.uid);
      const isSaved = savedReels.includes(reel.id);
      
      if (isSaved) {
        await updateDoc(userRef, {
          savedReels: arrayRemove(reel.id)
        });
        setSavedReels(prev => prev.filter(id => id !== reel.id));
        setToast({ message: 'Removed from saved', amount: 0 });
      } else {
        await updateDoc(userRef, {
          savedReels: arrayUnion(reel.id)
        });
        setSavedReels(prev => [...prev, reel.id]);
        setToast({ message: 'Reel saved!', amount: 0 });
      }
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      console.error('Error saving reel:', error);
      setToast({ message: 'Failed to save reel', amount: 0 });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleSaveStatus = async (update: any) => {
    if (!user) return;
    const isSaved = savedStatuses.includes(update.id);
    try {
      if (isSaved) {
        setSavedStatuses(prev => prev.filter(id => id !== update.id));
        await updateDoc(doc(db, 'users', user.uid), {
          savedStatuses: arrayRemove(update.id),
          updatedAt: serverTimestamp()
        });
        setToast({ message: 'Removed from saved', amount: 0 });
      } else {
        setSavedStatuses(prev => [...prev, update.id]);
        await updateDoc(doc(db, 'users', user.uid), {
          savedStatuses: arrayUnion(update.id),
          updatedAt: serverTimestamp()
        });
        setToast({ message: 'Status saved!', amount: 0 });
      }
    } catch (err) {
      console.error('Error saving status:', err);
    }
    setTimeout(() => setToast(null), 3000);
  };

  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentingItem, setCommentingItem] = useState<any>(null);
  const [commentText, setCommentText] = useState('');
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleCommentReel = (reel: any) => {
    setCommentingItem({ ...reel, type: 'reel' });
    setShowCommentModal(true);
  };

  const handleCommentStatus = (status: any) => {
    triggerHaptic();
    setCommentingItem({ ...status, type: 'status' });
    setShowCommentModal(true);
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        setSearchQuery(event.results[0][0].transcript);
      };
      recognition.start();
    }
  };

  const handleSubmitComment = async () => {
    if (!user || !commentingItem || !commentText.trim()) return;
    setIsPostingComment(true);
    try {
      const collectionName = commentingItem.type === 'reel' ? 'reels' : 'statuses';
      const itemRef = doc(db, collectionName, commentingItem.id);
      
      // In a real app, we'd have a separate comments collection
      // For now, we'll just increment a counter or add to an array if the schema allows
      // But looking at the rules, we don't have a comments array defined in the validator
      // So we'll just show a success toast and close
      
      setToast({ message: 'Comment posted!', amount: 0 });
      setTimeout(() => setToast(null), 3000);
      setShowCommentModal(false);
      setCommentText('');
    } catch (error) {
      console.error("Error posting comment:", error);
    } finally {
      setIsPostingComment(false);
    }
  };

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

  const toggleFavorite = async (e: React.MouseEvent | null, id: string) => {
    if (e) e.stopPropagation();
    if (!user) return;
    
    const isFavorite = favorites.includes(id);
    setFavorites(prev => isFavorite ? prev.filter(f => f !== id) : [...prev, id]);
    
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        favorites: isFavorite ? arrayRemove(id) : arrayUnion(id),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const toggleFollow = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!user) return;

    const isFollowing = followedBusinesses.includes(id);
    setFollowedBusinesses(prev => isFollowing ? prev.filter(f => f !== id) : [...prev, id]);

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        followedBusinesses: isFollowing ? arrayRemove(id) : arrayUnion(id),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const filteredCategories = activeCategories.filter(cat => 
    (t[cat.id] || cat.label || '').toLowerCase().includes(searchQuery?.toLowerCase() || '')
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
    setSelectedStatus({ 
      service: { 
        id: service.id, 
        name: service.name, 
        isPro: service.isPro, 
        whatsapp: service.whatsapp,
        followers: service.followers // Assuming followers array is needed, pass only if it's not circular
      }, 
      update 
    });
    if (user) {
      addDoc(collection(db, 'statusViews'), {
        statusId: update.id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userAvatar: user.photoURL || '',
        timestamp: serverTimestamp()
      }).catch(err => console.error("Error adding status view:", err));
    }
  };

  const handleViewOffer = (service: any) => {
    setSelectedService(service);
    addEarnings(2, t.earnOffers, 'offer');
  };



  const handleSubmitReview = async () => {
    if (!selectedService || !user) return;
    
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
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          reviewedServices: arrayUnion(selectedService.id),
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error updating reviewed services:', err);
      }
    }

    setNewReview({ rating: 5, comment: '' });
  };
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % (activeBanners.length || 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  if (isAuthReady && !user) {
    return (
      <div className="flex flex-col min-h-screen bg-white max-w-md mx-auto shadow-2xl relative overflow-hidden items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-[#D32F2F] rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
              <MapPin className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">{t.appName}</h1>
            <p className="text-gray-600 font-medium">{t.tagline}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 space-y-6">
            <h2 className="text-xl font-bold text-center text-gray-800">Welcome Back</h2>
            
            {!confirmationResult ? (
              <form onSubmit={handleMobileLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Mobile Number</label>
                  <input 
                    type="tel" 
                    required
                    placeholder="+91 9876543210"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all ${
                      mobileError ? 'border-red-500 bg-red-50' : 'border-gray-200'
                    }`}
                    value={mobileNumber}
                    onChange={e => {
                      setMobileNumber(e.target.value);
                      if (mobileError) setMobileError('');
                    }}
                  />
                  {mobileError && (
                    <p className="mt-1 text-xs text-red-500 font-medium">{mobileError}</p>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform"
                >
                  Send OTP
                </button>
              </form>
            ) : (
              <form onSubmit={verifyMobileOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Enter OTP</label>
                  <input 
                    type="text" 
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    placeholder="123456"
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none text-center tracking-[0.5em] font-mono text-lg"
                    value={mobileOtp}
                    onChange={e => setMobileOtp(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform"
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

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <button 
              onClick={handleLogin}
              className="w-full flex items-center justify-center gap-3 py-3 bg-white border border-gray-200 text-gray-800 font-bold rounded-xl shadow-sm hover:bg-gray-50 active:scale-95 transition-all"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </button>

            <button 
              onClick={() => setShowAdminLogin(true)}
              className="w-full flex items-center justify-center gap-3 py-3 bg-gray-50 border border-gray-200 text-gray-800 font-bold rounded-xl shadow-sm hover:bg-gray-100 active:scale-95 transition-all"
            >
              <ShieldCheck className="w-5 h-5" />
              Admin Login
            </button>
          </div>
        </div>
        
        {/* Admin Login Modal */}
        <AnimatePresence>
          {showAdminLogin && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowAdminLogin(false)}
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
                      setShowAdminLogin(false);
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
                  <button type="button" onClick={() => setShowAdminLogin(false)} className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl">Cancel</button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl z-[300] flex items-center gap-2 whitespace-nowrap"
            >
              <span className="font-medium">{toast.message}</span>
              {toast.amount > 0 && (
                <span className="text-green-400 font-bold">+{toast.amount}₹</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <div id="recaptcha-container"></div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'} max-w-md mx-auto shadow-2xl relative transition-colors duration-300`}>
      {isAppLoading && <LoadingOverlay />}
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
      {activeTab !== 'reels' && (
        <header className="bg-[#D32F2F] text-white p-4 pt-6 shadow-lg z-40 sticky top-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
              <button 
                onClick={() => { triggerHaptic(); setShowScanner(true); }}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <QrCode className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-xl font-bold leading-tight">{t.appName}</h1>
                <button 
                  onClick={() => setShowCityPicker(true)}
                  className="flex items-center gap-1 text-xs opacity-90 hover:opacity-100 transition-opacity"
                >
                  <MapPin className="w-3 h-3" />
                  {currentCity.name}
                  <ChevronDown className="w-3 h-3" />
                </button>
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
                <Languages className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-3 w-3 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              className={`block w-full pl-10 pr-10 py-2 border border-transparent rounded-lg leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 sm:text-sm transition-all ${isListening ? 'animate-pulse ring-2 ring-red-400' : ''}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button onClick={startListening} className={`absolute inset-y-0 right-0 pr-3 flex items-center ${isListening ? 'text-red-500' : 'text-gray-400'}`}>
              <LucideIcons.Mic className="h-3 w-3" />
            </button>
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
      )}

      {/* Banner Carousel */}
      {activeTab !== 'reels' && (
        <div className="px-4 pt-4 z-20">
          <div className={`relative w-full aspect-[21/9] ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'} overflow-hidden rounded-2xl shadow-sm transition-colors`}>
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
      )}

      {/* Main Grid */}
      <main className="flex-1 p-4 pb-24">
        {activeTab === 'orders' && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#D32F2F]" />
              {t.orders}
            </h2>
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <ShoppingBag className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-500">{t.noOrders}</p>
                <button 
                  onClick={() => setActiveTab('home')}
                  className="mt-4 text-[#D32F2F] font-bold text-sm"
                >
                  {t.browse}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div 
                    key={order.id} 
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowOrderDetailsModal(true);
                    }}
                    className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer active:scale-95 transition-transform"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${order.type === 'room' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                      {order.type === 'room' ? <Hotel className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-gray-900">{order.businessName}</h3>
                      <p className="text-xs text-gray-500">{order.item.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          order.status === 'Confirmed' ? 'bg-green-100 text-green-600' :
                          order.status === 'Pending' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {order.status}
                        </span>
                        <span className="text-[10px] text-gray-400">{order.date || (order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'Recent')}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-gray-900">₹{order.amount.toLocaleString()}</p>
                      <ChevronRight className="w-4 h-4 text-gray-300 ml-auto mt-1" />
                    </div>
                  </div>
                ))}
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
                              src={(service.statusUpdates[0] as any).mediaUrl} 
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

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Play className="w-5 h-5 text-[#D32F2F]" />
                {t.statusUpdates}
              </h2>
            </div>
            
            {followedBusinesses.length > 0 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 pb-2">
                {['All', 'Offers', 'News', 'Alerts'].map(filter => (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                      statusFilter === filter
                        ? 'bg-[#D32F2F] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            )}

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
                  .map(service => {
                    // Filter updates for this service based on the selected category
                    const filteredUpdates = statusFilter === 'All' 
                      ? service.statusUpdates 
                      : service.statusUpdates.filter((u: any) => u.category === statusFilter);
                    
                    return { ...service, filteredUpdates };
                  })
                  .filter(service => service.filteredUpdates.length > 0)
                  .sort((a, b) => {
                    const timeA = a.filteredUpdates[0].timestamp || 0;
                    const timeB = b.filteredUpdates[0].timestamp || 0;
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
                        <h3 className="font-bold text-gray-900 text-sm">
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
                        </h3>
                        <p className="text-[10px] text-gray-500">{service.filteredUpdates[0].date}</p>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-xl overflow-hidden relative">
                      <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar">
                        {service.filteredUpdates.map((update: any, index: number) => (
                          <div 
                            key={update.id}
                            className="w-full flex-shrink-0 snap-center cursor-pointer"
                            onClick={() => handleViewStatus(service, update)}
                          >
                            {update.type === 'image' ? (
                              <div className="aspect-video w-full relative">
                                <img 
                                  src={update.mediaUrl} 
                                  alt="" 
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                            ) : update.type === 'video' ? (
                              <div className="aspect-video w-full bg-black relative">
                                <video 
                                  src={update.mediaUrl}
                                  className="w-full h-full object-cover opacity-80"
                                  preload="metadata"
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                                    <Play className="w-6 h-6 text-white fill-current ml-1" />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="aspect-video w-full bg-[#D32F2F] flex items-center justify-center p-6 text-center">
                                <p className="text-white font-bold text-lg">{update.content}</p>
                              </div>
                            )}
                            <div className="p-3">
                              <p className="text-xs text-gray-800 leading-relaxed line-clamp-3 mb-2">
                                {update.content}
                              </p>
                              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                                <span className="text-[10px] font-bold text-[#D32F2F] uppercase tracking-wider">
                                  {update.category || t[service.categoryId] || service.categoryId}
                                </span>
                                <span className="text-[10px] font-medium text-gray-400">
                                  {update.date}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {service.filteredUpdates.length > 1 && (
                        <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded-full font-bold flex items-center gap-1">
                          <div className="flex gap-1">
                            {service.filteredUpdates.map((_: any, i: number) => (
                              <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-white' : 'bg-white/50'}`} />
                            ))}
                          </div>
                        </div>
                      )}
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
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          logInteraction(service.id, service.name, service.phone, 'call');
                          window.location.href = `tel:${service.phone}`;
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {t.call}
                      </button>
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
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && (userRole === 'admin' || userRole === 'sub-admin') && (
          <div className="p-6">
            {userRole === 'admin' && (
              <button onClick={() => setActiveTab('business-registration')} className="w-full p-3 bg-red-600 text-white font-bold rounded-xl mb-6">Register Pro Business</button>
            )}
            <AdminPanel userRole={userRole} />
          </div>
        )}

        {activeTab === 'owner-panel' && business && (
          <BusinessOwnerPanel business={business} onClose={() => setActiveTab('home')} />
        )}

        {activeTab === 'business-registration' && (
          <BusinessRegistration user={user} />
        )}

        {activeTab === 'reels' && (
          <div 
            className="h-[calc(100vh-70px)] overflow-y-scroll snap-y snap-mandatory bg-black relative rounded-3xl mx-2 my-2 shadow-2xl flex flex-col gap-8 p-2 no-scrollbar"
            onScroll={(e) => {
              const container = e.currentTarget;
              const itemHeight = container.offsetHeight - 16;
              const index = Math.round(container.scrollTop / (itemHeight + 32)); // accounting for gap-8 (32px)
              if (index !== activeReelIndex && index >= 0 && index < filteredReels.length) {
                setActiveReelIndex(index);
                setReelWatchTime(0);
                setSessionReelPoints(0);
              }
            }}
          >
            {/* Reels Title Overlay */}
            <div className="absolute top-6 left-16 z-20 pointer-events-none">
              <h2 className="text-2xl font-bold text-white drop-shadow-lg">Reels</h2>
            </div>

            <div className="absolute top-4 right-4 z-30 flex gap-2">
              <button 
                onClick={() => setShowReelSearch(!showReelSearch)}
                className={`p-2 rounded-full shadow-lg active:scale-95 transition-colors ${showReelSearch ? 'bg-white text-black' : 'bg-black/50 text-white backdrop-blur-md'}`}
              >
                <Search className="w-6 h-6" />
              </button>
              {user && (
                <button 
                  onClick={() => {
                    setSelectedPostType('Reels');
                    setShowPostModal(true);
                  }}
                  className="bg-[#D32F2F] text-white p-2 rounded-full shadow-lg active:scale-95 transition-transform"
                >
                  <Plus className="w-6 h-6" />
                </button>
              )}
            </div>

            <AnimatePresence>
              {showReelSearch && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="absolute top-20 left-4 right-4 z-20 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl space-y-4"
                >
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Search tags, captions..."
                      value={reelSearchQuery}
                      onChange={(e) => setReelSearchQuery(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-xl py-2 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#D32F2F] transition-all"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select 
                      value={reelCategoryFilter}
                      onChange={(e) => setReelCategoryFilter(e.target.value)}
                      className="flex-1 bg-white/10 border border-white/20 rounded-xl py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#D32F2F] transition-all"
                    >
                      <option value="" className="text-black">All Categories</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.label} className="text-black">{cat.label}</option>
                      ))}
                    </select>
                    <select 
                      value={reelSortBy}
                      onChange={(e) => setReelSortBy(e.target.value as 'recent' | 'trending')}
                      className="flex-1 bg-white/10 border border-white/20 rounded-xl py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#D32F2F] transition-all"
                    >
                      <option value="recent" className="text-black">Recent</option>
                      <option value="trending" className="text-black">Trending</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {filteredReels.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-white/50 font-medium">
                <Search className="w-12 h-12 mb-4 opacity-20" />
                <p>No reels found matching your criteria.</p>
                {(reelSearchQuery || reelCategoryFilter) && (
                  <button 
                    onClick={() => {
                      setReelSearchQuery('');
                      setReelCategoryFilter('');
                    }}
                    className="mt-4 px-4 py-2 bg-white/10 rounded-xl text-sm hover:bg-white/20 transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              filteredReels.map((reel, index) => (
              <motion.div 
                key={reel.id} 
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                animate={{ 
                  opacity: activeReelIndex === index ? 1 : 0.4, 
                  scale: activeReelIndex === index ? 1 : 0.92,
                  filter: activeReelIndex === index ? 'blur(0px)' : 'blur(2px)'
                }}
                transition={{ 
                  duration: 0.6, 
                  ease: [0.22, 1, 0.36, 1],
                  opacity: { duration: 0.4 }
                }}
                className="h-full w-full shrink-0 snap-start relative flex items-center justify-center overflow-hidden bg-black rounded-3xl border border-white/5 shadow-2xl"
                onClick={(e) => {
                  const now = Date.now();
                  if (now - reelLastTap < 300) {
                    // Double tap: Like and Save
                    const rect = e.currentTarget.getBoundingClientRect();
                    setShowHeart({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                    setTimeout(() => setShowHeart(null), 1000);
                    handleLikeReel(reel);
                    handleSaveReel(reel);
                    setReelLastTap(0);
                  } else {
                    // Single tap: Open modal
                    setSelectedReel(reel);
                    setReelLastTap(now);
                  }
                }}
              >
                {showHeart && (
                  <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [0, 1.5, 1], opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8 }}
                    style={{ left: showHeart.x - 40, top: showHeart.y - 40 }}
                    className="absolute z-[100] pointer-events-none"
                  >
                    <Heart className="w-20 h-20 text-[#D32F2F] fill-[#D32F2F] drop-shadow-[0_0_15px_rgba(211,47,47,0.8)]" />
                  </motion.div>
                )}
                {reel.videoUrl ? (
                  <ReelVideo 
                    reel={reel} 
                    isActive={activeReelIndex === index} 
                    isMuted={isMuted} 
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-white/40">
                    <LucideIcons.VideoOff className="w-12 h-12" />
                    <span className="text-xs">Video unavailable</span>
                  </div>
                )}
                
                {/* Mute Toggle */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMuted(!isMuted);
                  }}
                  className="absolute top-4 left-4 z-20 bg-black/40 p-2 rounded-full backdrop-blur-md border border-white/10"
                >
                  {isMuted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
                </button>

                {/* Earning Indicator */}
                {activeReelIndex === index && isPrime && (
                  <div className="absolute top-4 right-16 z-20 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 flex flex-col gap-1 shadow-lg min-w-[140px]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${reelWatchTime % 15 === 0 && reelWatchTime > 0 ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'}`} />
                        <span className="text-[11px] text-white font-bold uppercase tracking-wider">
                          {(viewedReelsPoints[reel.id] || 0) >= 5 ? t.pointsEarned : t.watchEarn}
                        </span>
                      </div>
                      <span className="text-[10px] text-yellow-400 font-bold">
                        {viewedReelsPoints[reel.id] || 0}/5
                      </span>
                    </div>
                    {(viewedReelsPoints[reel.id] || 0) < 5 && (
                      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-yellow-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${(reelWatchTime % 15) / 15 * 100}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {isMuted && activeReelIndex === index && (
                  <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                    <div className="bg-black/40 p-4 rounded-full backdrop-blur-md">
                      <VolumeX className="w-12 h-12 text-white opacity-50" />
                    </div>
                  </div>
                )}

                <div className="absolute bottom-6 left-4 text-white max-w-[75%] drop-shadow-lg z-20 flex flex-col gap-3">
                  {/* Business Info & Follow */}
                  {(() => {
                    const service = services.find(s => s.id === reel.userId || s.userId === reel.userId);
                    const category = dbCategories.find(c => c.id === reel.category);
                    return (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-400 to-[#D32F2F] p-[2px] shadow-lg">
                            <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden border border-black/20">
                              {(service as any)?.image || (service as any)?.images?.[0] ? (
                                <img src={(service as any).image || (service as any).images[0]} className="w-full h-full object-cover" />
                              ) : (
                                <User className="w-5 h-5 text-white" />
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold tracking-tight">{service?.name || 'Official Channel'}</span>
                              {service?.verified && <LucideIcons.CheckCircle2 className="w-3.5 h-3.5 text-blue-400 fill-blue-400/20" />}
                            </div>
                            <span className="text-[11px] font-medium text-white/80 bg-white/10 px-2 py-0.5 rounded-md w-fit mt-0.5">
                              {category?.label || reel.category || 'General'}
                            </span>
                          </div>
                          {service && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFollow(e, service.id);
                              }}
                              className={`ml-2 px-4 py-1.5 rounded-lg text-[11px] font-bold border transition-all active:scale-95 ${
                                followedBusinesses.includes(service.id) 
                                  ? 'bg-transparent border-white/40 text-white backdrop-blur-sm' 
                                  : 'bg-white border-white text-black shadow-lg'
                              }`}
                            >
                              {followedBusinesses.includes(service.id) ? 'Following' : 'Follow'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                  <div className="flex flex-col gap-1">
                    <p className="font-bold text-base leading-snug drop-shadow-md">{reel.caption}</p>
                    {reel.description && <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">{reel.description}</p>}
                    {reel.tags && reel.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {reel.tags.map((tag: string, i: number) => (
                          <span key={i} className="text-[10px] font-bold text-blue-300">#{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="absolute bottom-4 right-4 flex flex-col gap-6 text-white pb-4 drop-shadow-lg z-20">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLikeReel(reel);
                    }}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <Heart className={`w-8 h-8 ${reel.likes?.includes(user?.uid) ? 'text-[#D32F2F] fill-[#D32F2F]' : ''}`} />
                    <span className="text-xs font-bold">{reel.likes?.length || 0}</span>
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCommentReel(reel);
                    }}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <MessageCircle className="w-8 h-8" />
                    <span className="text-xs font-bold">{reel.comments || 0}</span>
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShareReel(reel);
                    }}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <Share2 className="w-8 h-8" />
                    <span className="text-xs font-bold">Share</span>
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveReel(reel);
                    }}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <Bookmark className={`w-8 h-8 ${savedReels.includes(reel.id) ? 'text-yellow-400 fill-yellow-400' : ''}`} />
                    <span className="text-xs font-bold">{savedReels.includes(reel.id) ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
                {/* Progress Bar */}
                {activeReelIndex === index && !viewedReels.includes(reel.id) && isPrime && (
                  <div className="absolute bottom-0 left-0 h-1 bg-white/20 w-full z-30">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((reelWatchTime / 60) * 100, 100)}%` }}
                      className="h-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]"
                    />
                  </div>
                )}
              </motion.div>
            )))}
          </div>
        )}

        {activeTab !== 'following' && activeTab !== 'admin' && activeTab !== 'reels' && (
          (activeTab === 'home' ? filteredCategories : favoriteCategories).length > 0 ? (
            <>
              <div className={`grid ${showAllCategories ? 'grid-cols-3' : 'grid-cols-4'} gap-y-6 gap-x-2`}>
              {(activeTab === 'home' ? filteredCategories : favoriteCategories)
                .slice(0, showAllCategories ? undefined : 11)
                .map((cat) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  key={cat.id} 
                  className="flex flex-col items-center gap-1 group cursor-pointer relative"
                  onClick={() => setSelectedCategory(cat)}
                >
                  <div className={`w-16 h-16 rounded-2xl ${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-black/50' : 'bg-white border-gray-100 shadow-gray-200/50'} border flex items-center justify-center shadow-lg transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1 group-active:scale-95`}>
                    <div className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-red-500/20 text-red-400' : 'bg-red-50 text-[#D32F2F]'} flex items-center justify-center transition-colors`}>
                      {(() => {
                        const Icon = cat.icon || LucideIcons.HelpCircle;
                        return <Icon className="w-6 h-6" strokeWidth={2} />;
                      })()}
                    </div>
                  </div>
                  <span className={`text-[11px] text-center font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} leading-tight mt-1`}>
                    {t[cat.id] || cat.label}
                  </span>
                </motion.div>
              ))}
              
              {/* More/Less Button */}
              {(activeTab === 'home' ? filteredCategories : favoriteCategories).length > 11 && (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center gap-1 group cursor-pointer relative"
                  onClick={() => setShowAllCategories(!showAllCategories)}
                >
                  <div className={`w-16 h-16 rounded-2xl ${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-black/50' : 'bg-white border-gray-100 shadow-gray-200/50'} border flex items-center justify-center shadow-lg transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1 group-active:scale-95`}>
                    <div className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-500'} flex items-center justify-center transition-colors`}>
                      {showAllCategories ? (
                        <ChevronUp className="w-6 h-6" strokeWidth={2} />
                      ) : (
                        <Plus className="w-6 h-6" strokeWidth={2} />
                      )}
                    </div>
                  </div>
                  <span className={`text-[11px] text-center font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} leading-tight mt-1`}>
                    {showAllCategories ? t.less : t.more}
                  </span>
                </motion.div>
              )}
            </div>

            {/* Trending Services Section */}
            <div className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  {t.trending}
                </h2>
              </div>
              <div className="space-y-4">
                {services
                  .sort((a, b) => b.rating - a.rating)
                  .slice(0, 3)
                  .map(service => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={`trending-${service.id}`}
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
                              {service.isPro && (
                                <span className="bg-[#25D366] text-white text-[8px] px-1 py-0.5 rounded font-black">PRO</span>
                              )}
                            </h3>
                            <p className="text-[10px] text-gray-500 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {service.address}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="bg-green-50 text-green-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                ★ {service.rating}
                              </div>
                              <p className="text-[10px] text-gray-400 flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {service.followers?.length || 0}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Quick Action Buttons */}
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-50">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            logInteraction(service.id, service.name, service.phone, 'call');
                            window.location.href = `tel:${service.phone}`;
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {t.call}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            logInteraction(service.id, service.name, service.phone, 'message');
                            window.open(`https://wa.me/${(service.whatsapp || service.phone || '').replace(/\D/g, '')}`, '_blank');
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {t.whatsapp}
                        </button>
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
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* New Services Section */}
            <div className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                  {t.newServices}
                </h2>
              </div>
              <div className="space-y-4">
                {services
                  .slice(-3)
                  .reverse()
                  .map(service => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={`new-${service.id}`}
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
                              <span className="bg-blue-500 text-white text-[8px] px-1 py-0.5 rounded font-black uppercase">NEW</span>
                            </h3>
                            <p className="text-[10px] text-gray-500 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {service.address}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="bg-green-50 text-green-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                ★ {service.rating}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Quick Action Buttons */}
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-50">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            logInteraction(service.id, service.name, service.phone, 'call');
                            window.location.href = `tel:${service.phone}`;
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {t.call}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            logInteraction(service.id, service.name, service.phone, 'message');
                            window.open(`https://wa.me/${(service.whatsapp || service.phone || '').replace(/\D/g, '')}`, '_blank');
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-bold active:scale-95 transition-transform"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {t.whatsapp}
                        </button>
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
                    </motion.div>
                  ))}
              </div>
            </div>
          </>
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
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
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
              <button 
                onClick={() => {
                  setSelectedCategory(null);
                }}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
              >
                <Home className="w-5 h-5" />
                <span className="text-xs font-bold">Home</span>
              </button>
            </div>

            <div className={`flex-1 overflow-y-auto p-4 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
              {/* Subcategory Banner Carousel */}
              <div className="mb-6">
                <div className={`relative w-full aspect-[21/9] ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'} overflow-hidden rounded-2xl shadow-sm transition-colors`}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentBanner}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0"
                    >
                      <img 
                        src={activeBanners[currentBanner]?.image || `https://picsum.photos/seed/${selectedCategory.id}/800/400`} 
                        alt={selectedCategory.label}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                        <h2 className="text-lg font-bold">{t[selectedCategory.id]} Offers</h2>
                        <p className="text-xs opacity-90">Discover the best {t[selectedCategory.id]?.toLowerCase() || ''} near you</p>
                      </div>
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

              <div className="grid grid-cols-4 gap-y-6 gap-x-2">
                {selectedCategory.subcategories?.map((sub: any, idx: number) => (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ delay: idx * 0.05 }}
                    key={sub.label}
                    className="flex flex-col items-center gap-1 group cursor-pointer relative"
                    onClick={() => setSelectedSubcategory(sub.label)}
                  >
                    <div className={`w-16 h-16 rounded-2xl ${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-black/50' : 'bg-white border-gray-100 shadow-gray-200/50'} border flex items-center justify-center shadow-lg transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1 group-active:scale-95`}>
                      <div className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-red-500/20 text-red-400' : 'bg-red-50 text-[#D32F2F]'} flex items-center justify-center transition-colors`}>
                        {sub.icon && <sub.icon className="w-6 h-6" strokeWidth={2} />}
                      </div>
                    </div>
                    <span className={`text-[11px] text-center font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} leading-tight mt-1`}>
                      {sub.label}
                    </span>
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
                  <h3 className="font-bold text-sm">
                    {selectedStatus.service.isPro ? (
                      <span 
                        className="hover:underline cursor-pointer text-[#25D366]"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCloseStatus();
                          setSelectedService(selectedStatus.service);
                          setShowWhatsAppChannel(true);
                        }}
                      >
                        {selectedStatus.service.name}
                      </span>
                    ) : (
                      selectedStatus.service.name
                    )}
                  </h3>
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
                <div className="relative w-full h-full flex items-center justify-center">
                  {selectedStatus.update.mediaUrl ? (
                    <video 
                      src={selectedStatus.update.mediaUrl} 
                      playsInline
                      loop
                      muted={isMuted}
                      className="max-w-full max-h-full object-contain rounded-xl"
                      onLoadedData={(e) => {
                        const playPromise = e.currentTarget.play();
                        if (playPromise !== undefined) {
                          playPromise.catch((error) => {
                            if (error.name !== 'AbortError') {
                              setIsMuted(true);
                              e.currentTarget.play().catch(() => {});
                            }
                          });
                        }
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-white/40">
                      <LucideIcons.VideoOff className="w-12 h-12" />
                      <span className="text-xs">Video unavailable</span>
                    </div>
                  )}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMuted(!isMuted);
                    }}
                    className="absolute bottom-4 right-4 z-20 bg-black/40 p-2 rounded-full backdrop-blur-md border border-white/10"
                  >
                    {isMuted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
                  </button>
                </div>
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
              
              {/* Interaction Buttons for Status Viewer */}
              <div className="absolute right-4 bottom-32 flex flex-col gap-6 text-white z-20 drop-shadow-lg">
                <motion.button 
                  onClick={() => handleLikeStatus(selectedStatus.update)}
                  whileTap={{ scale: 1.5, rotate: 10 }}
                  className="flex flex-col items-center gap-1 transition-transform"
                >
                  <Heart className={`w-6 h-6 ${selectedStatus.update.likes?.includes(user?.uid) ? 'text-[#D32F2F] fill-[#D32F2F]' : 'text-white'}`} />
                  <span className="text-[10px] font-bold">{selectedStatus.update.likes?.length || 0}</span>
                </motion.button>
                <button 
                  onClick={() => handleCommentStatus(selectedStatus.update)}
                  className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                >
                  <MessageCircle className="w-6 h-6" />
                  <span className="text-[10px] font-bold">{selectedStatus.update.comments || 0}</span>
                </button>
                <button 
                  onClick={async () => {
                    if (navigator.share) {
                      await navigator.share({
                        title: 'Status Update',
                        text: selectedStatus.update.content || 'Check out this status!',
                        url: window.location.href
                      });
                    }
                  }}
                  className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                >
                  <Share2 className="w-6 h-6" />
                  <span className="text-[10px] font-bold">Share</span>
                </button>
                <button 
                  onClick={() => handleSaveStatus(selectedStatus.update)}
                  className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                >
                  <Bookmark className={`w-6 h-6 ${savedStatuses.includes(selectedStatus.update.id) ? 'text-yellow-400 fill-yellow-400' : ''}`} />
                  <span className="text-[10px] font-bold">{savedStatuses.includes(selectedStatus.update.id) ? 'Saved' : 'Save'}</span>
                </button>
              </div>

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
                  className="flex-1 bg-transparent border-none text-white text-sm px-2 focus:outline-none placeholder:text-white/60"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                      const message = encodeURIComponent(`Replying to your status: "${selectedStatus.update.content}"\n\n${e.currentTarget.value}`);
                      window.open(`https://wa.me/${selectedStatus.service.whatsapp}?text=${message}`, '_blank');
                      e.currentTarget.value = '';
                    }
                  }}
                />
                <button 
                  className="p-2 bg-[#25D366] rounded-full hover:bg-[#20bd5a] transition-colors"
                  onClick={(e) => {
                    const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                    if (input && input.value.trim()) {
                      const message = encodeURIComponent(`Replying to your status: "${selectedStatus.update.content}"\n\n${input.value}`);
                      window.open(`https://wa.me/${selectedStatus.service.whatsapp}?text=${message}`, '_blank');
                      input.value = '';
                    }
                  }}
                >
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
              className={`fixed inset-y-0 left-0 w-4/5 max-w-[300px] ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'} z-[160] shadow-2xl flex flex-col`}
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
                <div className={`cursor-pointer flex items-center justify-between gap-4 p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200 shadow-sm'} border mb-4`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'} flex items-center justify-center`}>
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-sm">Haptics</span>
                  </div>
                  <button
                    onClick={() => setIsHapticsEnabled(!isHapticsEnabled)}
                    className={`w-12 h-6 rounded-full transition-colors ${isHapticsEnabled ? 'bg-[#D32F2F]' : (isDarkMode ? 'bg-gray-700' : 'bg-gray-300')}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isHapticsEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                  </button>
                </div>
                    {business && (
                      <motion.div 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`cursor-pointer flex items-center gap-4 p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200 shadow-sm'} border transition-all duration-200 mb-4`}
                        onClick={() => {
                          setActiveTab('owner-panel');
                          setIsSidebarOpen(false);
                        }}
                      >
                        <div className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-red-500/20 text-red-400' : 'bg-red-50 text-[#D32F2F]'} flex items-center justify-center`}>
                          <Store className="w-6 h-6" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm">Business Owner Panel</span>
                          <span className="text-[10px] opacity-70">Manage your business</span>
                        </div>
                      </motion.div>
                    )}
                    {user && (
                      <>
                        <motion.div 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`cursor-pointer flex items-center gap-4 p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200 shadow-sm'} border transition-all duration-200 mb-4`}
                          onClick={() => {
                            setShowProfile(true);
                            setIsSidebarOpen(false);
                            setEditDisplayName(userData?.displayName || user.displayName || '');
                            setEditEmail(userData?.email || user.email || '');
                            setEditMobile(userData?.mobileNumber || user.phoneNumber || '');
                          }}
                        >
                          <div className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-50 text-blue-600'} flex items-center justify-center`}>
                            <User className="w-6 h-6" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">My Profile</span>
                            <span className="text-[10px] opacity-70">View and edit profile</span>
                          </div>
                        </motion.div>
                        {kycStatus === 'approved' && (
                          <button 
                            onClick={() => {
                              setShowBusinessProfile(true);
                              setIsSidebarOpen(false);
                              setBusinessData(business || {
                                name: '',
                                email: '',
                                address: '',
                                location: '',
                                whatsapp: '',
                                instagram: '',
                                mobile: ''
                              });
                            }}
                            className={`w-full flex items-center gap-4 p-4 rounded-xl ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} transition-colors mb-4`}
                          >
                            <Briefcase className="w-5 h-5 text-[#D32F2F]" />
                            <span className="font-bold">Business Profile</span>
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            setActiveTab('referrals');
                            setIsSidebarOpen(false);
                          }}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} transition-colors mb-4`}
                        >
                          <Users className="w-5 h-5 text-[#D32F2F]" />
                          <span className="font-bold">Referrals</span>
                        </button>
                        {isPrime && (
                          <button 
                            onClick={() => {
                              setShowStatusModal(true);
                              setIsSidebarOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg active:scale-95 transition-all mb-4"
                          >
                            <Plus className="w-5 h-5" />
                            <span className="font-bold">Post Status</span>
                          </button>
                        )}
                      </>
                    )}
                {user && (userRole === 'admin' || userRole === 'sub-admin') && (
                  <button 
                    onClick={() => {
                      setActiveTab('admin');
                      setIsSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-red-600 text-white shadow-lg active:scale-95 transition-all mb-4"
                  >
                    <Settings className="w-5 h-5" />
                    <span className="font-bold">Admin Panel</span>
                  </button>
                )}
                <button 
                  onClick={() => {
                    setIsSidebarOpen(false);
                    setShowCityPicker(true);
                  }}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} transition-colors mb-2`}
                >
                  <MapPin className="w-5 h-5 text-[#D32F2F]" />
                  <span className="font-bold">Change City</span>
                </button>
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
                <button 
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl ${isDarkMode ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-50 text-gray-700'} transition-colors mb-2`}
                >
                  {isDarkMode ? <Sun className="w-5 h-5 text-[#D32F2F]" /> : <Moon className="w-5 h-5 text-[#D32F2F]" />}
                  <span className="font-medium">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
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
                    className={`w-full flex items-center gap-4 p-4 rounded-xl ${isDarkMode ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-50 text-gray-700'} transition-colors`}
                  >
                    <item.icon className="w-5 h-5 text-[#D32F2F]" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </div>

              {user && (
                <div className={`p-4 border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl ${isDarkMode ? 'bg-red-900/20 text-red-400 hover:bg-red-900/40' : 'bg-red-50 hover:bg-red-100 text-red-600'} transition-colors`}
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="font-bold">Logout</span>
                  </button>
                </div>
              )}

              <div className={`p-6 border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-100'} text-center`}>
                <p className={`text-[10px] ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{t.version} 1.2.0 ({t.build} 2026)</p>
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
              <div className="flex items-center gap-2">
                <button 
                  onClick={markAllAsRead}
                  className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full"
                >
                  {t.markRead}
                </button>
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
                >
                  <Home className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm text-gray-500">No notifications yet.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id}
                    onClick={() => {
                      if (n.type === 'status') {
                        const service = services.find(s => s.id === (n as any).serviceId);
                        const update = service?.statusUpdates.find((u: any) => u.id === (n as any).updateId);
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
                ))
              )}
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
            <div className="bg-[#37474F] text-white p-4 pt-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold">{t.preferences}</h2>
              </div>
              <button 
                onClick={() => setShowSettings(false)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
              >
                <Home className="w-5 h-5" />
                <span className="text-xs font-bold">Home</span>
              </button>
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
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowCityPicker(false)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold">{t.changeCity}</h2>
              </div>
              <button 
                onClick={() => setShowCityPicker(false)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
              >
                <Home className="w-5 h-5" />
                <span className="text-xs font-bold">Home</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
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
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowLangPicker(false)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold">{t.changeLang}</h2>
              </div>
              <button 
                onClick={() => setShowLangPicker(false)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
              >
                <Home className="w-5 h-5" />
                <span className="text-xs font-bold">Home</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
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
      <SubcategoryOverlay
        selectedSubcategory={selectedSubcategory}
        setSelectedSubcategory={setSelectedSubcategory}
        setSelectedCategory={setSelectedCategory}
        t={t}
        filterVerified={filterVerified}
        setFilterVerified={setFilterVerified}
        sortByRating={sortByRating}
        setSortByRating={setSortByRating}
        displayServices={displayServices}
        handleServiceClick={handleServiceClick}
        toggleFavorite={toggleFavorite}
        setToast={setToast}
        handleViewStatus={handleViewStatus}
        setSelectedService={setSelectedService}
        setShowWhatsAppChannel={setShowWhatsAppChannel}
      />
      <ServiceDetailsOverlay
        selectedService={selectedService}
        setSelectedService={setSelectedService}
        setSelectedSubcategory={setSelectedSubcategory}
        setSelectedCategory={setSelectedCategory}
        handleViewStatus={handleViewStatus}
        toggleFavorite={toggleFavorite}
        setToast={setToast}
        setShowWhatsAppChannel={setShowWhatsAppChannel}
        t={t}
        toggleFollow={toggleFollow}
        followedBusinesses={followedBusinesses}
        services={services}
        setShowReviewForm={setShowReviewForm}
        setCheckoutItem={setCheckoutItem}
        setCheckoutType={setCheckoutType}
        setShowCheckoutModal={setShowCheckoutModal}
        isPrime={isPrime}
        reviewedServices={reviewedServices}
      />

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

      {/* Business Profile Modal */}
      <AnimatePresence>
        {showBusinessProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowBusinessProfile(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h2 className="text-xl font-bold">Business Profile</h2>
                <button 
                  onClick={() => setShowBusinessProfile(false)}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[70vh]">
                <form onSubmit={handleUpdateBusinessProfile} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Business Name</label>
                    <input 
                      type="text" 
                      value={businessData.name}
                      onChange={(e) => setBusinessData({...businessData, name: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                      placeholder="Business Name"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Business Email</label>
                    <input 
                      type="email" 
                      value={businessData.email}
                      onChange={(e) => setBusinessData({...businessData, email: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                      placeholder="Business Email"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Address</label>
                    <textarea 
                      value={businessData.address}
                      onChange={(e) => setBusinessData({...businessData, address: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                      placeholder="Business Address"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Google Maps Location URL</label>
                    <input 
                      type="text" 
                      value={businessData.location}
                      onChange={(e) => setBusinessData({...businessData, location: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                      placeholder="https://maps.google.com/..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase ml-1">WhatsApp</label>
                      <input 
                        type="tel" 
                        value={businessData.whatsapp}
                        onChange={(e) => {
                          setBusinessData({...businessData, whatsapp: e.target.value});
                          if (businessMobileError) setBusinessMobileError('');
                        }}
                        className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all ${
                          businessMobileError && businessMobileError.includes('WhatsApp') ? 'border-red-500 bg-red-50' : 'border-gray-200'
                        }`}
                        placeholder="+91 9876543210"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase ml-1">Instagram</label>
                      <input 
                        type="text" 
                        value={businessData.instagram}
                        onChange={(e) => setBusinessData({...businessData, instagram: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                        placeholder="Instagram Handle"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Business Mobile</label>
                    <input 
                      type="tel" 
                      value={businessData.mobile}
                      onChange={(e) => {
                        setBusinessData({...businessData, mobile: e.target.value});
                        if (businessMobileError) setBusinessMobileError('');
                      }}
                      className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all ${
                        businessMobileError ? 'border-red-500 bg-red-50' : 'border-gray-200'
                      }`}
                      placeholder="+91 9876543210"
                    />
                    {businessMobileError && (
                      <p className="mt-1 text-xs text-red-500 font-medium">{businessMobileError}</p>
                    )}
                  </div>
                  <button 
                    type="submit"
                    className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl hover:bg-[#B71C1C] transition-colors shadow-lg shadow-red-200"
                  >
                    Save Business Profile
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Comment Modal */}
      <AnimatePresence>
        {showCommentModal && (
          <div className="fixed inset-0 z-[400] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full max-w-md bg-white rounded-t-3xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-800">Comments</h3>
                <button onClick={() => setShowCommentModal(false)} className="p-2 bg-gray-100 rounded-full">
                  <Plus className="w-5 h-5 rotate-45 text-gray-500" />
                </button>
              </div>
              
              <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto no-scrollbar">
                <div className="text-center py-8 text-gray-400">
                  <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No comments yet. Be the first to comment!</p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
                <input 
                  type="text" 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 bg-transparent border-none text-sm px-2 focus:outline-none"
                />
                <button 
                  onClick={handleSubmitComment}
                  disabled={isPostingComment || !commentText.trim()}
                  className="px-4 py-2 bg-[#D32F2F] text-white rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {isPostingComment ? '...' : 'Post'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Status Modal */}
      <AnimatePresence>
        {showStatusModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowStatusModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h2 className="text-xl font-bold">Post Status Update</h2>
                <button 
                  onClick={() => setShowStatusModal(false)}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[70vh]">
                <form onSubmit={handlePostStatus} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Category</label>
                    <select 
                      value={statusData.category}
                      onChange={(e) => setStatusData({...statusData, category: e.target.value, subcategory: ''})}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  {statusData.category && (
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase ml-1">Subcategory</label>
                      <select 
                        value={statusData.subcategory}
                        onChange={(e) => setStatusData({...statusData, subcategory: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                        required
                      >
                        <option value="">Select Subcategory</option>
                        {activeCategories.find(c => c.id === statusData.category)?.subcategories.map((sub: any) => (
                          <option key={typeof sub === 'string' ? sub : sub.label} value={typeof sub === 'string' ? sub : sub.label}>
                            {typeof sub === 'string' ? sub : sub.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Status Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['text', 'image', 'video'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setStatusData({...statusData, type: type as any})}
                          className={`py-2 rounded-xl text-sm font-bold capitalize transition-all ${
                            statusData.type === type 
                              ? 'bg-[#D32F2F] text-white shadow-md' 
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Content</label>
                    <textarea 
                      value={statusData.content}
                      onChange={(e) => setStatusData({...statusData, content: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D32F2F] outline-none"
                      placeholder="What's on your mind?"
                      rows={4}
                      required
                    />
                  </div>

                  {(statusData.type === 'image' || statusData.type === 'video') && (
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase ml-1">Upload {statusData.type}</label>
                      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:border-[#D32F2F] transition-colors cursor-pointer relative">
                        <div className="space-y-1 text-center">
                          <Plus className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="flex text-sm text-gray-600">
                            <span className="relative cursor-pointer bg-white rounded-md font-medium text-[#D32F2F] hover:text-[#B71C1C]">
                              Upload a file
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {statusData.media ? statusData.media.name : `PNG, JPG, MP4 up to 10MB`}
                          </p>
                        </div>
                        <input 
                          type="file" 
                          className="absolute inset-0 opacity-0 cursor-pointer" 
                          accept={statusData.type === 'image' ? "image/*" : "video/*"}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) setStatusData({...statusData, media: file});
                          }}
                        />
                      </div>
                    </div>
                  )}

                    <button 
                      type="submit"
                      className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl hover:bg-[#B71C1C] transition-colors shadow-lg shadow-red-200 flex items-center justify-center gap-2"
                    >
                      Post Status
                    </button>
                </form>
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

      {/* Reel Details Modal */}
      <AnimatePresence>
        {selectedReel && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            className="fixed inset-0 z-[200] bg-white flex flex-col max-w-md mx-auto"
          >
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSelectedReel(null)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold truncate">Reel Details</h2>
              </div>
              <button 
                onClick={() => setSelectedReel(null)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
              >
                <Home className="w-5 h-5" />
                <span className="text-xs font-bold">Home</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="aspect-[9/16] bg-black rounded-2xl overflow-hidden">
                <video src={selectedReel.videoUrl} className="w-full h-full object-cover" controls />
              </div>
              <h3 className="text-xl font-bold">{selectedReel.caption}</h3>
              <div className="flex items-center justify-between gap-4">
                <button 
                  onClick={() => handleLikeReel(selectedReel)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full font-bold"
                >
                  <Heart className={`w-5 h-5 ${selectedReel.likes?.includes(user?.uid) ? 'fill-[#D32F2F] text-[#D32F2F]' : ''}`} />
                  {selectedReel.likes?.length || 0}
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full font-bold">
                  <MessageCircle className="w-5 h-5" />
                  Comment
                </button>
                <button 
                  onClick={() => handleSaveReel(selectedReel.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full font-bold"
                >
                  <Bookmark className="w-5 h-5" />
                  Save
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full font-bold">
                  <Share2 className="w-5 h-5" />
                  Share
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WhatsApp Channel Modal */}
      <AnimatePresence>
        {showWhatsAppChannel && selectedService && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 z-[200] bg-[#efeae2] flex flex-col max-w-md mx-auto"
          >
            {/* Header */}
            <div className="bg-[#075e54] text-white p-3 flex items-center gap-3 shadow-md z-10">
              <button 
                onClick={() => setShowWhatsAppChannel(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors -ml-1"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="w-10 h-10 rounded-full bg-white/20 overflow-hidden flex-shrink-0">
                <img src={`https://picsum.photos/seed/${selectedService.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold truncate flex items-center gap-1">
                  {selectedService.name}
                  {selectedService.verified && <CheckCircle2 className="w-4 h-4 text-[#25D366] fill-white" />}
                </h2>
                <p className="text-xs text-white/80 truncate">Official Channel • {selectedService.followers?.length || 0} followers</p>
              </div>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Search className="w-5 h-5" />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat">
              {/* Channel Info Card */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center mb-6">
                <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-3 overflow-hidden">
                  <img src={`https://picsum.photos/seed/${selectedService.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <h3 className="font-bold text-gray-900 text-lg">{selectedService.name}</h3>
                <p className="text-sm text-gray-500 mb-4">Official Channel</p>
                <p className="text-sm text-gray-600 mb-4">Get the latest updates, exclusive offers, and priority support.</p>
                <button 
                  onClick={(e) => toggleFollow(e, selectedService.id)}
                  className={`w-full py-1.5 sm:py-2 rounded-full font-bold text-xs sm:text-sm transition-all ${
                    followedBusinesses.includes(selectedService.id) 
                      ? 'bg-gray-100 text-gray-600' 
                      : 'bg-[#075e54] text-white'
                  }`}
                >
                  {followedBusinesses.includes(selectedService.id) ? 'Following' : 'Follow'}
                </button>
              </div>

              {/* Status Updates as Chat Messages */}
              {selectedService.statusUpdates && selectedService.statusUpdates.length > 0 ? (
                selectedService.statusUpdates.map((update: any) => (
                  <div key={update.id} className="flex flex-col items-start max-w-[85%]">
                    <div className="bg-white rounded-2xl rounded-tl-none p-2 shadow-sm relative pb-6">
                      {update.type === 'image' && (
                        <div className="mb-2 rounded-xl overflow-hidden">
                          <img src={update.mediaUrl} alt="" className="w-full h-auto max-h-64 object-cover" referrerPolicy="no-referrer" />
                        </div>
                      )}
                      {update.type === 'video' && (
                        <div className="mb-2 rounded-xl overflow-hidden relative bg-black">
                          <video src={update.mediaUrl} className="w-full h-auto max-h-64 object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-10 h-10 bg-black/50 rounded-full flex items-center justify-center">
                              <Play className="w-5 h-5 text-white fill-current ml-1" />
                            </div>
                          </div>
                        </div>
                      )}
                      <p className="text-sm text-gray-800 whitespace-pre-wrap px-1">{update.content}</p>
                      <div className="absolute bottom-1 right-2 flex items-center gap-1">
                        <span className="text-[10px] text-gray-400">{update.date}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <div className="bg-[#dcf8c6] inline-block px-4 py-2 rounded-lg text-sm text-gray-700 shadow-sm">
                    No updates yet.
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-[#f0f0f0] p-2 flex items-center gap-2">
              <a 
                href={`https://wa.me/${selectedService.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-white py-3 px-4 rounded-full text-gray-500 text-sm flex items-center gap-2 shadow-sm"
              >
                <MessageCircle className="w-5 h-5" />
                Message business...
              </a>
            </div>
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
            <div className="bg-[#D32F2F] text-white p-4 pt-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowProfile(false)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold">My Profile</h2>
              </div>
              <button 
                onClick={() => setShowProfile(false)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2"
              >
                <Home className="w-5 h-5" />
                <span className="text-xs font-bold">Home</span>
              </button>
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
                
                {/* Prime Membership */}
                {!userData?.isPrime && (
                  <div className="mt-4 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-2xl p-4 border border-amber-200 shadow-lg text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Crown className="w-6 h-6 text-white" />
                        <span className="font-bold text-sm">Upgrade to Prime</span>
                      </div>
                      <button
                        type="button"
                        onClick={upgradeToPrime}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-amber-600 transition-colors"
                      >
                        Upgrade
                      </button>
                    </div>
                    <p className="text-[10px] text-white/80 mt-2 text-left">Unlock exclusive features and benefits.</p>
                  </div>
                )}
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                {/* Notification Settings */}
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-[#D32F2F]" />
                      <span className="font-bold text-sm">Push Notifications</span>
                    </div>
                    <button
                      type="button"
                      onClick={requestNotificationPermission}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        notificationPermission === 'granted' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-[#D32F2F] text-white'
                      }`}
                    >
                      {notificationPermission === 'granted' ? 'Enabled' : 'Enable'}
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-500">Get alerts for emergency updates, new services, and event reminders.</p>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Display Name</label>
                  <input 
                    type="text" 
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={editDisplayName}
                    onChange={e => setEditDisplayName(e.target.value)}
                  />
                </div>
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
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
                      profileMobileError ? 'border-red-500 bg-red-50' : 'border-gray-200'
                    }`}
                    value={editMobile}
                    onChange={e => {
                      setEditMobile(e.target.value);
                      if (profileMobileError) setProfileMobileError('');
                    }}
                    placeholder="+91 9876543210"
                  />
                  {profileMobileError && (
                    <p className="mt-1 text-xs text-red-500 font-medium">{profileMobileError}</p>
                  )}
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

              {/* Recent Calls Section */}
              {recentCalls.length > 0 && (
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
                  <div className="flex items-center gap-2 text-blue-600 mb-2">
                    <Phone className="w-5 h-5" />
                    <span className="font-bold">CRM Leads / Recent Calls</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white p-2 rounded-lg border">
                      <p className="text-[10px] text-gray-500">New</p>
                      <p className="font-bold text-sm">{recentCalls.filter(c => c.status === 'New').length}</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg border">
                      <p className="text-[10px] text-gray-500">Converted</p>
                      <p className="font-bold text-sm text-green-600">{recentCalls.filter(c => c.status === 'Deal Closed').length}</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg border">
                      <p className="text-[10px] text-gray-500">Lost</p>
                      <p className="font-bold text-sm text-red-600">{recentCalls.filter(c => c.status === 'Lost Lead').length}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {recentCalls.map((call) => (
                      <div key={call.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-xs">{call.businessName}</p>
                            <p className="text-[10px] text-gray-500">{call.businessMobile} • {call.type}</p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => window.location.href = `tel:${call.businessMobile}`} className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                              <Phone className="w-4 h-4" />
                            </button>
                            <button onClick={() => window.location.href = `sms:${call.businessMobile}`} className="p-2 bg-green-50 text-green-600 rounded-lg">
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <select 
                            value={call.status || 'New'} 
                            onChange={(e) => updateLead(call.id, { status: e.target.value })}
                            className="text-[10px] p-1 border rounded bg-gray-50"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Interested">Interested</option>
                            <option value="Visit Scheduled">Visit Scheduled</option>
                            <option value="Deal Closed">Deal Closed</option>
                            <option value="Lost Lead">Lost Lead</option>
                          </select>
                          <input 
                            type="text" 
                            value={call.notes || ''} 
                            onChange={(e) => updateLead(call.id, { notes: e.target.value })}
                            placeholder="Add notes..."
                            className="flex-1 text-[10px] p-1 border rounded bg-gray-50"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* My Orders Section */}
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
                <div className="flex items-center gap-2 text-[#D32F2F] mb-2">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="font-bold">My Orders & Bookings</span>
                </div>
                {orders.length > 0 ? (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div 
                        key={order.id} 
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowOrderDetailsModal(true);
                        }}
                        className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex gap-3 active:scale-95 transition-transform cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={order.item.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-0.5">
                            <h4 className="font-bold text-xs text-gray-900 truncate">{order.item.name}</h4>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                              order.status === 'Confirmed' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-500 mb-1">{order.businessName}</p>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold text-gray-700">₹{order.amount.toLocaleString()}</span>
                            <span className="text-[9px] text-gray-400">{order.date}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 italic text-center py-4">No orders or bookings yet.</p>
                )}
              </div>
            </div>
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
              <div className="p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">{t.postStatus}</h3>
                  <button onClick={() => setShowPostModal(false)} className="p-2 bg-gray-100 rounded-full">
                    <X className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    As a Prime Member, you can post status updates, offers, and reels to reach more customers.
                  </p>

                  <div className="space-y-3">
                    {!selectedPostType && (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Select Post Type</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['Status', 'Offer', 'Reels'].map(type => (
                            <button
                              key={type}
                              onClick={() => setSelectedPostType(type)}
                              className={`p-2 rounded-xl border text-sm font-bold capitalize transition-all ${
                                selectedPostType === type 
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

                    {selectedPostType && (
                      <>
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
                              {activeCategories.find(c => c.id === postCategory)?.subcategories?.map((sub: any) => (
                                <option key={typeof sub === 'string' ? sub : sub.label} value={typeof sub === 'string' ? sub : sub.label}>
                                  {typeof sub === 'string' ? sub : sub.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </>
                    )}

                    {postCategory && postSubcategory && (
                      <>
                        <div className="space-y-3">
                          {/* ... existing status/offer/reels specific fields ... */}
                          <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                              {selectedPostType === 'Reels' ? 'Caption' : 'Content'}
                            </label>
                            <textarea
                              value={postContent}
                              onChange={(e) => setPostContent(e.target.value)}
                              placeholder={selectedPostType === 'Reels' ? "Add a short caption..." : "What's on your mind?"}
                              className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all h-20 resize-none"
                            />
                          </div>

                          {selectedPostType === 'Reels' && (
                            <>
                              <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Description (Optional)</label>
                                <textarea
                                  value={postDescription}
                                  onChange={(e) => setPostDescription(e.target.value)}
                                  placeholder="Add a detailed description..."
                                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all h-24 resize-none"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Tags (Optional, comma separated)</label>
                                <input
                                  type="text"
                                  value={postTags}
                                  onChange={(e) => setPostTags(e.target.value)}
                                  placeholder="e.g. food, travel, pcmc"
                                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Schedule Post (Optional)</label>
                                <input
                                  type="datetime-local"
                                  value={postScheduleDate}
                                  onChange={(e) => setPostScheduleDate(e.target.value)}
                                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all"
                                />
                              </div>
                            </>
                          )}
                          
                          <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Select Media</label>
                            <input
                              type="file"
                              accept={selectedPostType === 'Reels' ? "video/*" : "image/*,video/*"}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  setPostMediaFile(file);
                                  setPostMediaUrl(URL.createObjectURL(file));
                                  setPostMediaType(file.type.startsWith('video') ? 'video' : 'image');
                                }
                              }}
                              className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#D32F2F] outline-none transition-all"
                            />
                          </div>
                        </div>

                        {postMediaUrl && (
                          <div className="relative rounded-2xl overflow-hidden bg-gray-100 aspect-video">
                            {postMediaType === 'video' ? (
                              <video src={postMediaUrl} className="w-full h-full object-cover" controls />
                            ) : (
                              <img src={postMediaUrl} className="w-full h-full object-cover" alt="Preview" referrerPolicy="no-referrer" />
                            )}
                            <button 
                              onClick={() => {
                                setPostMediaUrl('');
                                setPostMediaFile(null);
                              }}
                              className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                        <button
                          disabled={isPosting || !postContent || !postMediaFile}
                          onClick={async () => {
                            if (!postMediaFile) return;
                            setIsPosting(true);
                            try {
                              const mediaUrl = await uploadMedia(postMediaFile, selectedPostType === 'Reels' ? 'reels' : 'posts');
                              const postData = {
                                caption: postContent,
                                mediaUrl,
                                mediaType: postMediaType,
                                authorName: 'User',
                                authorPhoto: 'https://picsum.photos/seed/user/100/100',
                                likes: 0,
                                comments: 0,
                                createdAt: serverTimestamp(),
                                type: selectedPostType === 'Reels' ? 'reel' : 'post'
                              };
                              await addDoc(collection(db, selectedPostType === 'Reels' ? 'reels' : 'posts'), postData);
                              setShowPostModal(false);
                              setPostContent('');
                              setPostMediaFile(null);
                              setPostMediaUrl('');
                              setToast({ message: `${selectedPostType === 'Reels' ? 'Reel' : 'Post'} created successfully!`, amount: 0 });
                              setTimeout(() => setToast(null), 3000);
                            } catch (error) {
                              console.error("Error creating post:", error);
                              setToast({ message: "Failed to create post", amount: 0 });
                              setTimeout(() => setToast(null), 3000);
                            } finally {
                              setIsPosting(false);
                            }
                          }}
                          className="w-full py-3 bg-[#D32F2F] text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 mt-4 flex items-center justify-center gap-2"
                        >
                          {isPosting ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Posting...</span>
                            </>
                          ) : (
                            selectedPostType === 'Reels' ? 'Post Reel' : 'Create Post'
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Order Details Modal */}
      <AnimatePresence>
        {showOrderDetailsModal && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowOrderDetailsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className={`${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl transition-colors`}
              onClick={e => e.stopPropagation()}
            >
              <div className={`p-6 text-white text-center ${selectedOrder.type === 'room' ? 'bg-blue-600' : 'bg-orange-600'}`}>
                <div className="flex justify-between items-center mb-4">
                  <button onClick={() => setShowOrderDetailsModal(false)} className="p-2 bg-white/10 rounded-full">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full backdrop-blur-md">
                    Order Details
                  </span>
                  <div className="w-9" />
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
                  {selectedOrder.type === 'room' ? <Bed className="w-8 h-8" /> : <ShoppingBag className="w-8 h-8" />}
                </div>
                <h2 className="text-xl font-bold mb-1">{selectedOrder.status}</h2>
                <p className="text-white/80 text-xs font-medium">Order ID: {selectedOrder.id}</p>
              </div>

              <div className="p-6 space-y-6">
                <div className={`flex gap-4 items-start pb-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                    <img src={selectedOrder.item.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1`}>{selectedOrder.item.name}</h3>
                    <p className="text-xs text-gray-500 mb-2">{selectedOrder.businessName}</p>
                    <p className={`font-bold text-lg ${selectedOrder.type === 'room' ? 'text-blue-600' : 'text-orange-600'}`}>
                      ₹{selectedOrder.amount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Order Status</h4>
                  <div className="relative pl-6 space-y-6">
                    <div className={`absolute left-[7px] top-1 bottom-1 w-0.5 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`} />
                    
                    <div className="relative">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-green-500 ring-4 ring-green-100" />
                      <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Order Confirmed</p>
                      <p className="text-[10px] text-gray-500">{selectedOrder.date || (selectedOrder.createdAt?.toDate ? selectedOrder.createdAt.toDate().toLocaleDateString() : 'Recent')}</p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-blue-100" />
                      <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Processing</p>
                      <p className="text-[10px] text-gray-500">In progress</p>
                    </div>

                    <div className="relative opacity-50">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-gray-300" />
                      <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {selectedOrder.type === 'room' ? 'Check-in Complete' : 'Delivered'}
                      </p>
                      <p className="text-[10px] text-gray-500">{selectedOrder.estimatedTime || 'Pending'}</p>
                    </div>
                  </div>
                </div>

                <div className={`pt-6 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-100'} flex gap-3`}>
                  <button
                    onClick={() => {
                      setToast({ message: 'Support team notified!', amount: 0 });
                      setTimeout(() => setToast(null), 3000);
                    }}
                    className={`flex-1 py-3 ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'} font-bold rounded-xl text-sm active:scale-95 transition-all`}
                  >
                    Need Help?
                  </button>
                  <button
                    onClick={() => setShowOrderDetailsModal(false)}
                    className={`flex-1 py-3 text-white font-bold rounded-xl text-sm active:scale-95 transition-all ${
                      selectedOrder.type === 'room' ? 'bg-blue-600' : 'bg-orange-600'
                    }`}
                  >
                    Track Order
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckoutModal && checkoutItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowCheckoutModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className={`${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl transition-colors`}
              onClick={e => e.stopPropagation()}
            >
              <div className={`p-6 text-white text-center ${checkoutType === 'room' ? 'bg-blue-600' : 'bg-orange-600'}`}>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
                  {checkoutType === 'room' ? <Bed className="w-8 h-8" /> : <ShoppingBag className="w-8 h-8" />}
                </div>
                <h2 className="text-2xl font-bold mb-1">
                  {checkoutType === 'room' ? 'Book Room' : 'Buy Product'}
                </h2>
                <p className="text-white/80 text-sm font-medium">Confirm your selection</p>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex gap-4 items-start">
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                    <img src={checkoutItem.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg leading-tight mb-1">{checkoutItem.name}</h3>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">{checkoutItem.description}</p>
                    <p className="text-xl font-black text-[#D32F2F]">₹{checkoutItem.price.toLocaleString()}</p>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'} space-y-3`}>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Price</span>
                    <span className="font-bold">₹{checkoutItem.price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Service Fee</span>
                    <span className="font-bold text-green-600">FREE</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200 flex justify-between items-center">
                    <span className="font-bold">Total Amount</span>
                    <span className="text-xl font-black text-[#D32F2F]">₹{checkoutItem.price.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowCheckoutModal(false)}
                    className={`flex-1 py-3 font-bold rounded-xl text-sm active:scale-95 transition-all ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={async () => {
                      if (!user) {
                        setToast({ message: 'Please login to continue', amount: 0 });
                        setTimeout(() => setToast(null), 3000);
                        return;
                      }
                      try {
                        await addDoc(collection(db, 'orders'), {
                          userId: user.uid,
                          businessId: selectedService.id,
                          businessName: selectedService.name,
                          item: checkoutItem,
                          type: checkoutType,
                          amount: checkoutItem.price,
                          status: 'Pending',
                          createdAt: serverTimestamp()
                        });
                        setShowCheckoutModal(false);
                        setToast({ message: 'Order placed successfully!', amount: 0 });
                        setTimeout(() => setToast(null), 3000);
                        setActiveTab('orders');
                      } catch (err) {
                        console.error('Order error:', err);
                        setToast({ message: 'Failed to place order', amount: 0 });
                        setTimeout(() => setToast(null), 3000);
                      }
                    }}
                    className={`flex-1 py-3 text-white font-bold rounded-xl text-sm shadow-lg active:scale-95 transition-all ${checkoutType === 'room' ? 'bg-blue-600' : 'bg-orange-600'}`}
                  >
                    Confirm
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
            className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowWalletModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className={`${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl transition-colors`}
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-gradient-to-br from-green-500 to-emerald-700 p-6 text-white text-center relative">
                <Wallet className="w-12 h-12 mx-auto mb-3 opacity-90" />
                <p className="text-green-100 text-sm font-medium mb-1">{t.balance}</p>
                <h2 className="text-4xl font-bold mb-4">₹{walletBalance.toFixed(2)}</h2>
                
                {isPrime && (
                  <div className="flex items-center justify-center gap-2 mb-4 bg-white/10 rounded-xl p-2">
                    <Trophy className="w-5 h-5 text-yellow-300" />
                    <span className="text-lg font-bold">{reelPoints} {t.points}</span>
                  </div>
                )}
                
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

              <div className={`p-4 ${isDarkMode ? 'bg-gray-900/50' : 'bg-gray-50'} border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'} flex gap-2`}>
                <button 
                  onClick={() => setWalletTab('earnings')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${walletTab === 'earnings' ? 'bg-green-600 text-white shadow-md' : (isDarkMode ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-white text-gray-500 border-gray-200')}`}
                >
                  Earnings
                </button>
                <button 
                  onClick={() => setWalletTab('withdrawals')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${walletTab === 'withdrawals' ? 'bg-green-600 text-white shadow-md' : (isDarkMode ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-white text-gray-500 border-gray-200')}`}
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
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${earningFilter === f ? 'bg-green-100 text-green-700 border border-green-200' : (isDarkMode ? 'bg-gray-800 text-gray-500 border-gray-700' : 'bg-white text-gray-500 border-gray-200')}`}
                        >
                          {f.toUpperCase()}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-3">
                      {earnings
                        .filter(e => earningFilter === 'all' || e.type === earningFilter)
                        .map((earning) => (
                        <div key={earning.id} className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-3 rounded-xl border flex justify-between items-center shadow-sm`}>
                          <div>
                            <p className={`text-sm font-bold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>{earning.reason}</p>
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
                      <div key={w.id} className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-3 rounded-xl border shadow-sm`}>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className={`text-sm font-bold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>Withdrawal Request</p>
                            <p className="text-[10px] text-gray-400">
                              {w.createdAt?.toDate ? w.createdAt.toDate().toLocaleString() : 'Just now'}
                            </p>
                          </div>
                          <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>₹{w.amount}</p>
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
              
              <div className={`p-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <button
                  onClick={() => setShowWalletModal(false)}
                  className={`w-full py-3 ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'} font-bold rounded-xl active:scale-95 transition-transform`}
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

      <nav className={`fixed bottom-4 left-1/2 -translate-x-1/2 w-[92%] max-w-md ${activeTab === 'reels' ? 'bg-black/80 border-white/10' : (isDarkMode ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-200')} backdrop-blur-xl text-white flex items-center justify-around py-3 px-2 border rounded-3xl z-50 shadow-2xl transition-all duration-300`}>
        <div 
          onClick={() => { triggerHaptic(); setActiveTab('home'); }}
          className={`flex-1 flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'home' ? 'text-[#D32F2F]' : (isDarkMode ? 'text-gray-400' : 'text-gray-500')} hover:text-[#D32F2F]`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[9px] font-bold">{t.home}</span>
        </div>
        <div 
          onClick={() => { triggerHaptic(); setActiveTab('status'); }}
          className={`flex-1 flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'status' ? 'text-[#D32F2F]' : (isDarkMode ? 'text-gray-400' : 'text-gray-500')} hover:text-[#D32F2F]`}
        >
          <Play className="w-5 h-5" />
          <span className="text-[9px] font-bold">{t.statusUpdates}</span>
        </div>
        <div 
          onClick={() => { triggerHaptic(); setActiveTab('reels'); }}
          className={`flex-1 flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'reels' ? 'text-white' : (isDarkMode ? 'text-gray-400' : 'text-gray-500')} hover:text-[#D32F2F]`}
        >
          <div className={`p-2 rounded-full ${activeTab === 'reels' ? 'bg-[#D32F2F] shadow-lg shadow-[#D32F2F]/40' : 'bg-gray-100 dark:bg-gray-700'} transition-all`}>
            <LucideIcons.Video className="w-5 h-5" />
          </div>
        </div>
        
        <div 
          onClick={() => { triggerHaptic(); setActiveTab('payments'); }}
          className={`flex-1 flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'payments' ? 'text-[#D32F2F]' : (isDarkMode ? 'text-gray-400' : 'text-gray-500')} hover:text-[#D32F2F]`}
        >
          <CreditCard className="w-5 h-5" />
          <span className="text-[9px] font-bold">Payments</span>
        </div>

        <div 
          onClick={() => { triggerHaptic(); setActiveTab('orders'); }}
          className={`flex-1 flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'orders' ? 'text-[#D32F2F]' : (isDarkMode ? 'text-gray-400' : 'text-gray-500')} hover:text-[#D32F2F]`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[9px] font-bold">{t.orders}</span>
        </div>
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
      {showScanner && (
        <ScannerOverlay 
          onClose={() => setShowScanner(false)} 
          onScan={(data) => {
            console.log("Scanned:", data);
            setShowScanner(false);
          }} 
        />
      )}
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
