import { Organization, Donation, FoodRequest, DeliveryAssignment, InAppNotification } from '../types';

export const INITIAL_ORGANIZATIONS: Organization[] = [
  // DONORS
  {
    id: 'donor-1',
    name: 'ABC Restaurant',
    type: 'restaurant',
    role: 'donor',
    email: 'contact@abcrestaurant.chennai.in',
    phone: '+91 98401 23456',
    location: {
      lat: 13.0418,
      lng: 80.2341,
      address: 'Panagal Park, T. Nagar, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'FSSAI-TN-100293847',
    contactPerson: 'Ramanathan K.',
    rating: 4.8
  },
  {
    id: 'donor-2',
    name: 'Green Hotel',
    type: 'hotel',
    role: 'donor',
    email: 'events@greenhotel.in',
    phone: '+91 98402 34567',
    location: {
      lat: 13.0067,
      lng: 80.2570,
      address: 'Madhya Kailash, Adyar, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'FSSAI-TN-100482910',
    contactPerson: 'Priya Sundaram',
    rating: 4.9
  },
  {
    id: 'donor-3',
    name: 'Fresh Bakery',
    type: 'bakery',
    role: 'donor',
    email: 'orders@freshbakerymylapore.com',
    phone: '+91 98403 45678',
    location: {
      lat: 13.0336,
      lng: 80.2677,
      address: 'Luz Church Road, Mylapore, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'FSSAI-TN-100591029',
    contactPerson: 'Venkatachalam S.',
    rating: 4.7
  },
  {
    id: 'donor-4',
    name: 'College Canteen',
    type: 'college_canteen',
    role: 'donor',
    email: 'canteen@annauniv-guindy.edu.in',
    phone: '+91 98404 56789',
    location: {
      lat: 13.0072,
      lng: 80.2045,
      address: 'Kathipara / Guindy Institutional Area, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'FSSAI-TN-100827361',
    contactPerson: 'Murugan G.',
    rating: 4.6
  },
  {
    id: 'donor-5',
    name: 'City Catering',
    type: 'catering_service',
    role: 'donor',
    email: 'info@citycatererschennai.com',
    phone: '+91 98405 67890',
    location: {
      lat: 13.0850,
      lng: 80.2101,
      address: '2nd Avenue, Anna Nagar, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'FSSAI-TN-100918273',
    contactPerson: 'Anand Kumar',
    rating: 4.8
  },

  // RECEIVERS
  {
    id: 'receiver-1',
    name: 'Hope Orphanage',
    type: 'orphanage',
    role: 'receiver',
    email: 'director@hopeorphanage.org',
    phone: '+91 94441 12345',
    location: {
      lat: 12.9815,
      lng: 80.2180,
      address: 'Velachery Bypass Road, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'NGO-TN-2018-0912',
    contactPerson: 'Sister Mary Teresa',
    beneficiariesCount: 70,
    storageCapacity: 150,
    availableStorageTypes: ['ambient', 'refrigerated', 'warm_insulated'],
    priorAllocationsCount: 2
  },
  {
    id: 'receiver-2',
    name: 'Helping Hands NGO',
    type: 'ngo',
    role: 'receiver',
    email: 'relief@helpinghandsngo.org',
    phone: '+91 94442 23456',
    location: {
      lat: 13.0694,
      lng: 80.1948,
      address: 'Jawaharlal Nehru Road, Koyambedu, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'NGO-TN-2015-1849',
    contactPerson: 'Manoj Kumar',
    beneficiariesCount: 100,
    storageCapacity: 250,
    availableStorageTypes: ['ambient', 'refrigerated', 'warm_insulated'],
    priorAllocationsCount: 1
  },
  {
    id: 'receiver-3',
    name: 'Care Shelter',
    type: 'homeless_shelter',
    role: 'receiver',
    email: 'shelter@careshelter.org',
    phone: '+91 94443 34567',
    location: {
      lat: 12.9249,
      lng: 80.1000,
      address: 'GST Road, Tambaram Sanatorium, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'NGO-TN-2019-3829',
    contactPerson: 'Devi Meenakshi',
    beneficiariesCount: 50,
    storageCapacity: 100,
    availableStorageTypes: ['ambient', 'warm_insulated'],
    priorAllocationsCount: 0
  },
  {
    id: 'receiver-4',
    name: 'Community Kitchen',
    type: 'community_kitchen',
    role: 'receiver',
    email: 'coordinator@communitykitchen.in',
    phone: '+91 94444 45678',
    location: {
      lat: 12.9975,
      lng: 80.1989,
      address: 'Asarkhana Junction, Alandur, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'NGO-TN-2020-4920',
    contactPerson: 'Karthik Raja',
    beneficiariesCount: 80,
    storageCapacity: 200,
    availableStorageTypes: ['ambient', 'refrigerated', 'warm_insulated'],
    priorAllocationsCount: 1
  },
  {
    id: 'receiver-5',
    name: 'Elder Care Home',
    type: 'old_age_home',
    role: 'receiver',
    email: 'trust@eldercarechennai.org',
    phone: '+91 94445 56789',
    location: {
      lat: 13.0626,
      lng: 80.2432,
      address: 'Nungambakkam High Road, Chennai',
      city: 'Chennai'
    },
    isVerified: true,
    registrationNumber: 'NGO-TN-2016-5830',
    contactPerson: 'Saraswathi Ammal',
    beneficiariesCount: 40,
    storageCapacity: 80,
    availableStorageTypes: ['ambient', 'refrigerated'],
    priorAllocationsCount: 0
  }
];

export const INITIAL_DONATIONS: Donation[] = [
  {
    id: 'don-001',
    donorId: 'donor-1',
    donorName: 'ABC Restaurant',
    donorOrgType: 'restaurant',
    foodName: 'Vegetable Biryani & Dal',
    category: 'cooked_meals',
    description: 'Freshly prepared aromatic vegetable biryani packed in heat-sealed food-grade containers.',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=60',
    quantity: 100,
    remainingQuantity: 100,
    unit: 'meals',
    dietaryType: 'vegetarian',
    preparationTime: new Date(Date.now() - 1000 * 60 * 90).toISOString(), // 1.5h ago
    availableFromTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    safeConsumptionDeadline: new Date(Date.now() + 1000 * 60 * 60 * 3.5).toISOString(), // 3.5h left (Urgent)
    storageRequirement: 'warm_insulated',
    storageTemperature: 'Above 60°C insulated',
    pickupLocation: {
      lat: 13.0418,
      lng: 80.2341,
      address: 'Panagal Park, T. Nagar, Chennai',
      city: 'Chennai'
    },
    contactName: 'Ramanathan K.',
    contactPhone: '+91 98401 23456',
    status: 'Available',
    safetyVerified: true,
    safetyNotes: 'FSSAI compliant thermal pack. Checked at 65°C.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString()
  },
  {
    id: 'don-002',
    donorId: 'donor-2',
    donorName: 'Green Hotel',
    donorOrgType: 'hotel',
    foodName: 'South Indian Thali Packets',
    category: 'cooked_meals',
    description: 'Buffet surplus: Sambar rice, curd rice, poriyal, and chapatis safely packed.',
    imageUrl: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=500&auto=format&fit=crop&q=60',
    quantity: 80,
    remainingQuantity: 80,
    unit: 'meals',
    dietaryType: 'vegetarian',
    preparationTime: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    availableFromTime: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    safeConsumptionDeadline: new Date(Date.now() + 1000 * 60 * 60 * 4.5).toISOString(),
    storageRequirement: 'warm_insulated',
    pickupLocation: {
      lat: 13.0067,
      lng: 80.2570,
      address: 'Madhya Kailash, Adyar, Chennai',
      city: 'Chennai'
    },
    contactName: 'Priya Sundaram',
    contactPhone: '+91 98402 34567',
    status: 'Available',
    safetyVerified: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString()
  },
  {
    id: 'don-003',
    donorId: 'donor-3',
    donorName: 'Fresh Bakery',
    donorOrgType: 'bakery',
    foodName: 'Artisan Whole Wheat Bread & Buns',
    category: 'bread_bakery',
    description: 'Baked this morning. Includes whole wheat sandwich bread and dinner rolls.',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=60',
    quantity: 60,
    remainingQuantity: 60,
    unit: 'packets',
    dietaryType: 'vegetarian',
    preparationTime: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    availableFromTime: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    safeConsumptionDeadline: new Date(Date.now() + 1000 * 60 * 60 * 22).toISOString(), // 22h left
    storageRequirement: 'ambient',
    pickupLocation: {
      lat: 13.0336,
      lng: 80.2677,
      address: 'Luz Church Road, Mylapore, Chennai',
      city: 'Chennai'
    },
    contactName: 'Venkatachalam S.',
    contactPhone: '+91 98403 45678',
    status: 'Available',
    safetyVerified: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString()
  },
  {
    id: 'don-004',
    donorId: 'donor-4',
    donorName: 'College Canteen',
    donorOrgType: 'college_canteen',
    foodName: 'Ghee Rice & Veg Kurma',
    category: 'cooked_meals',
    description: 'Campus lunch surplus stored immediately in insulated containers.',
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=60',
    quantity: 50,
    remainingQuantity: 50,
    unit: 'meals',
    dietaryType: 'vegetarian',
    preparationTime: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
    availableFromTime: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    safeConsumptionDeadline: new Date(Date.now() + 1000 * 60 * 60 * 2.8).toISOString(), // 2.8h (Critical window)
    storageRequirement: 'warm_insulated',
    pickupLocation: {
      lat: 13.0072,
      lng: 80.2045,
      address: 'Kathipara / Guindy Institutional Area, Chennai',
      city: 'Chennai'
    },
    contactName: 'Murugan G.',
    contactPhone: '+91 98404 56789',
    status: 'Available',
    safetyVerified: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString()
  },
  {
    id: 'don-005',
    donorId: 'donor-5',
    donorName: 'City Catering',
    donorOrgType: 'catering_service',
    foodName: 'Wedding Feast Meals',
    category: 'cooked_meals',
    description: 'High-quality catered lunch from corporate symposium: Pulao, Paneer Gravy, Roti, Kheer.',
    imageUrl: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=500&auto=format&fit=crop&q=60',
    quantity: 120,
    remainingQuantity: 120,
    unit: 'meals',
    dietaryType: 'vegetarian',
    preparationTime: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    availableFromTime: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    safeConsumptionDeadline: new Date(Date.now() + 1000 * 60 * 60 * 5.0).toISOString(),
    storageRequirement: 'warm_insulated',
    pickupLocation: {
      lat: 13.0850,
      lng: 80.2101,
      address: '2nd Avenue, Anna Nagar, Chennai',
      city: 'Chennai'
    },
    contactName: 'Anand Kumar',
    contactPhone: '+91 98405 67890',
    status: 'Available',
    safetyVerified: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  }
];

export const INITIAL_REQUESTS: FoodRequest[] = [
  {
    id: 'req-001',
    receiverId: 'receiver-1',
    receiverName: 'Hope Orphanage',
    receiverOrgType: 'orphanage',
    beneficiaryCount: 70,
    foodCategory: 'cooked_meals',
    dietaryRequirement: 'vegetarian',
    requiredQuantity: 70,
    allocatedQuantity: 0,
    unit: 'meals',
    urgencyLevel: 'Critical',
    preferredDeliveryTime: new Date(Date.now() + 1000 * 60 * 60 * 2.5).toISOString(),
    deliveryLocation: {
      lat: 12.9815,
      lng: 80.2180,
      address: 'Velachery Bypass Road, Chennai',
      city: 'Chennai'
    },
    storageCapacity: 150,
    storageConditionAvailable: ['ambient', 'refrigerated', 'warm_insulated'],
    specialInstructions: 'Dinner for children aged 5-16. Please arrive before 7:30 PM.',
    contactName: 'Sister Mary Teresa',
    contactPhone: '+91 94441 12345',
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString()
  },
  {
    id: 'req-002',
    receiverId: 'receiver-2',
    receiverName: 'Helping Hands NGO',
    receiverOrgType: 'ngo',
    beneficiaryCount: 100,
    foodCategory: 'cooked_meals',
    dietaryRequirement: 'vegetarian',
    requiredQuantity: 100,
    allocatedQuantity: 0,
    unit: 'meals',
    urgencyLevel: 'High',
    preferredDeliveryTime: new Date(Date.now() + 1000 * 60 * 60 * 3.5).toISOString(),
    deliveryLocation: {
      lat: 13.0694,
      lng: 80.1948,
      address: 'Jawaharlal Nehru Road, Koyambedu, Chennai',
      city: 'Chennai'
    },
    storageCapacity: 250,
    storageConditionAvailable: ['ambient', 'refrigerated', 'warm_insulated'],
    specialInstructions: 'Distribution for daily wage workers and shelter residents.',
    contactName: 'Manoj Kumar',
    contactPhone: '+91 94442 23456',
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString()
  },
  {
    id: 'req-003',
    receiverId: 'receiver-3',
    receiverName: 'Care Shelter',
    receiverOrgType: 'homeless_shelter',
    beneficiaryCount: 50,
    foodCategory: 'cooked_meals',
    dietaryRequirement: 'vegetarian',
    requiredQuantity: 50,
    allocatedQuantity: 0,
    unit: 'meals',
    urgencyLevel: 'High',
    preferredDeliveryTime: new Date(Date.now() + 1000 * 60 * 60 * 4.0).toISOString(),
    deliveryLocation: {
      lat: 12.9249,
      lng: 80.1000,
      address: 'GST Road, Tambaram Sanatorium, Chennai',
      city: 'Chennai'
    },
    storageCapacity: 100,
    storageConditionAvailable: ['ambient', 'warm_insulated'],
    contactName: 'Devi Meenakshi',
    contactPhone: '+91 94443 34567',
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 70).toISOString()
  },
  {
    id: 'req-004',
    receiverId: 'receiver-4',
    receiverName: 'Community Kitchen',
    receiverOrgType: 'community_kitchen',
    beneficiaryCount: 80,
    foodCategory: 'cooked_meals',
    dietaryRequirement: 'vegetarian',
    requiredQuantity: 80,
    allocatedQuantity: 0,
    unit: 'meals',
    urgencyLevel: 'Medium',
    preferredDeliveryTime: new Date(Date.now() + 1000 * 60 * 60 * 5.0).toISOString(),
    deliveryLocation: {
      lat: 12.9975,
      lng: 80.1989,
      address: 'Asarkhana Junction, Alandur, Chennai',
      city: 'Chennai'
    },
    storageCapacity: 200,
    storageConditionAvailable: ['ambient', 'refrigerated', 'warm_insulated'],
    contactName: 'Karthik Raja',
    contactPhone: '+91 94444 45678',
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  },
  {
    id: 'req-005',
    receiverId: 'receiver-5',
    receiverName: 'Elder Care Home',
    receiverOrgType: 'old_age_home',
    beneficiaryCount: 40,
    foodCategory: 'bread_bakery',
    requiredQuantity: 40,
    allocatedQuantity: 0,
    unit: 'packets',
    urgencyLevel: 'Normal',
    preferredDeliveryTime: new Date(Date.now() + 1000 * 60 * 60 * 8.0).toISOString(),
    deliveryLocation: {
      lat: 13.0626,
      lng: 80.2432,
      address: 'Nungambakkam High Road, Chennai',
      city: 'Chennai'
    },
    storageCapacity: 80,
    storageConditionAvailable: ['ambient', 'refrigerated'],
    specialInstructions: 'Soft bread items suitable for senior citizens.',
    contactName: 'Saraswathi Ammal',
    contactPhone: '+91 94445 56789',
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString()
  }
];

export const INITIAL_NOTIFICATIONS: InAppNotification[] = [
  {
    id: 'notif-1',
    title: 'Food Safety Verification Approved',
    message: 'ABC Restaurant has been verified by the municipal food safety officer.',
    type: 'success',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: false,
    targetRole: 'all'
  },
  {
    id: 'notif-2',
    title: 'Urgent Food Request Received',
    message: 'Hope Orphanage submitted a Critical dinner request for 70 beneficiaries in Velachery.',
    type: 'warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    read: false,
    targetRole: 'all'
  },
  {
    id: 'notif-3',
    title: 'Safe Consumption Window Notice',
    message: 'College Canteen donation (#don-004) has 2.8 hours remaining. Priority matching initiated.',
    type: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    read: false,
    targetRole: 'all'
  }
];
