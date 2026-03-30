import { db } from './firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

export const initialServices = [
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
    categoryId: 'shops',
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
    categoryId: 'shops',
    subcategoryId: 'Clothing',
    verified: true,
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
    name: 'Success Coaching Center',
    address: 'Akurdi Railway Station Road, Pimpri-Chinchwad',
    phone: '+91 20 5555 6666',
    whatsapp: '919876543217',
    location: 'https://maps.google.com',
    hours: '09:00 AM - 07:00 PM',
    rating: 4.1,
    type: 'business',
    categoryId: 'education',
    subcategoryId: 'Coaching',
    verified: true,
    cityId: 'pcmc',
    reviews: []
  }
];

export const initialCategories = [
  { id: "emergency", label: "Emergency", icon: "AlertCircle", subcategories: ["Police", "Fire Brigade", "Ambulance", "Blood Bank", "Disaster Management"] },
  { id: "health", label: "Health", icon: "Heart", subcategories: ["Hospitals", "Diagnostic Centers", "Pharmacies", "Yoga & Fitness", "Ayurveda"] },
  { id: "doctors", label: "Doctors", icon: "Stethoscope", subcategories: ["General Physician", "Pediatrician", "Dentist", "Cardiologist", "Orthopedic"] },
  { id: "education", label: "Education", icon: "BookOpen", subcategories: ["Schools", "Colleges", "Coaching Classes", "Libraries", "Vocational Training"] },
  { id: "food", label: "Food Zone", icon: "Utensils", subcategories: ["Restaurants", "Cafes", "Fast Food", "Bakeries", "Street Food"] },
  { id: "hotels", label: "Hotels", icon: "Hotel", subcategories: ["Luxury Hotels", "Budget Hotels", "Guest Houses", "Resorts", "Lodging"] },
  { id: "shops", label: "Shops", icon: "ShoppingBag", subcategories: ["Grocery", "Clothing", "Electronics", "Footwear", "Furniture"] },
  { id: "showroom", label: "Showroom", icon: "Store", subcategories: ["Car Showrooms", "Bike Showrooms", "Jewelry", "Watch Stores", "Appliances"] },
  { id: "marriage", label: "Marriage", icon: "Users", subcategories: ["Marriage Halls", "Decorators", "Catering", "Photography", "Bridal Wear"] },
  { id: "services", label: "Services", icon: "Wrench", subcategories: ["Plumbing", "Electrical", "AC Repair", "Cleaning", "Pest Control"] },
  { id: "rent", label: "Rent", icon: "Home", subcategories: ["Apartments", "Commercial Shops", "Offices", "PG / Hostels", "Warehouses"] },
  { id: "companies", label: "Companies", icon: "Briefcase", subcategories: ["IT Companies", "Manufacturing", "Logistics", "Real Estate", "Startups"] },
  { id: "consultants", label: "Consultants", icon: "FileText", subcategories: ["Legal Advice", "Financial Planning", "Tax Consultants", "HR Services", "Visa/Passport"] },
  { id: "construction", label: "Construction", icon: "HardHat", subcategories: ["Architects", "Civil Engineers", "Interior Design", "Building Materials", "Contractors"] },
  { id: "job", label: "Job", icon: "Briefcase", subcategories: ["Full-time Jobs", "Part-time Jobs", "Work from Home", "Freelance", "Internships"] },
  { id: "transports", label: "Transports", icon: "Truck", subcategories: ["Cabs/Taxis", "Bus Services", "Packers & Movers", "Vehicle Rentals", "Couriers"] },
  { id: "gov", label: "Govt/Bank", icon: "Building", subcategories: ["Municipal Office", "Post Office", "Public Banks", "Private Banks", "Aadhaar Centers"] },
  { id: "events", label: "Events", icon: "Calendar", subcategories: ["Music Concerts", "Workshops", "Sports Events", "Festivals", "Business Seminars"] },
  { id: "vote", label: "Vote", icon: "CheckSquare", subcategories: ["Voter Registration", "Polling Booths", "Candidate Info", "Election News", "Results"] }
];

export const initialCities = [
  { id: 'pcmc', name: 'PCMC' },
  { id: 'pune', name: 'Pune' },
  { id: 'mumbai', name: 'Mumbai' }
];

export const migrateBusinesses = async () => {
  for (const service of initialServices) {
    await setDoc(doc(db, 'businesses', service.id), service);
  }
  
  for (const category of initialCategories) {
    await setDoc(doc(db, 'categories', category.id), category);
  }

  for (const city of initialCities) {
    await setDoc(doc(db, 'cities', city.id), city);
  }
  
  console.log('Migration complete');
};
