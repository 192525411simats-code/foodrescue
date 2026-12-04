export type UserRole = 'donor' | 'receiver' | 'delivery' | 'admin';

export type DonorOrgType = 
  | 'restaurant' 
  | 'hotel' 
  | 'bakery' 
  | 'supermarket' 
  | 'college_canteen' 
  | 'marriage_hall' 
  | 'event_organizer' 
  | 'catering_service';

export type ReceiverOrgType = 
  | 'ngo' 
  | 'orphanage' 
  | 'old_age_home' 
  | 'homeless_shelter' 
  | 'community_kitchen' 
  | 'food_bank';

export type FoodCategory = 
  | 'cooked_meals' 
  | 'bread_bakery' 
  | 'packaged_food' 
  | 'raw_produce' 
  | 'dairy_beverages';

export type StorageCondition = 
  | 'ambient' 
  | 'refrigerated' 
  | 'warm_insulated' 
  | 'frozen';

export type DietaryType = 'vegetarian' | 'non_vegetarian' | 'vegan';

export type DonationStatus = 
  | 'Available' 
  | 'Matching' 
  | 'Reserved' 
  | 'Assigned' 
  | 'Ready for Pickup' 
  | 'Collected' 
  | 'Delivered' 
  | 'Expired' 
  | 'Cancelled';

export type UrgencyLevel = 'Critical' | 'High' | 'Medium' | 'Normal';

export interface LocationCoordinates {
  lat: number;
  lng: number;
  address: string;
  landmark?: string;
  city: string;
}

export interface Organization {
  id: string;
  name: string;
  type: DonorOrgType | ReceiverOrgType | 'logistics';
  role: UserRole;
  email: string;
  phone: string;
  location: LocationCoordinates;
  isVerified: boolean;
  registrationNumber: string;
  contactPerson: string;
  beneficiariesCount?: number;
  storageCapacity?: number; // in kg/meals
  availableStorageTypes?: StorageCondition[];
  priorAllocationsCount?: number;
  rating?: number;
}

export interface Donation {
  id: string;
  donorId: string;
  donorName: string;
  donorOrgType: DonorOrgType;
  foodName: string;
  category: FoodCategory;
  description: string;
  imageUrl?: string;
  quantity: number;
  remainingQuantity: number;
  unit: 'meals' | 'packets' | 'kg';
  dietaryType: DietaryType;
  preparationTime: string; // ISO
  availableFromTime: string; // ISO
  safeConsumptionDeadline: string; // ISO
  storageRequirement: StorageCondition;
  storageTemperature?: string;
  pickupLocation: LocationCoordinates;
  contactName: string;
  contactPhone: string;
  status: DonationStatus;
  safetyVerified: boolean;
  safetyNotes?: string;
  createdAt: string;
}

export interface FoodRequest {
  id: string;
  receiverId: string;
  receiverName: string;
  receiverOrgType: ReceiverOrgType;
  beneficiaryCount: number;
  foodCategory: FoodCategory;
  dietaryRequirement?: DietaryType;
  requiredQuantity: number;
  allocatedQuantity: number;
  unit: 'meals' | 'packets' | 'kg';
  urgencyLevel: UrgencyLevel;
  preferredDeliveryTime: string; // ISO
  deliveryLocation: LocationCoordinates;
  storageCapacity: number;
  storageConditionAvailable: StorageCondition[];
  specialInstructions?: string;
  contactName: string;
  contactPhone: string;
  status: 'Pending' | 'Partially Matched' | 'Fulfilled' | 'Cancelled';
  createdAt: string;
}

export interface DonorReceiverMatch {
  id: string;
  donationId: string;
  requestId: string;
  donorId: string;
  donorName: string;
  receiverId: string;
  receiverName: string;
  foodName: string;
  allocatedQuantity: number;
  unit: 'meals' | 'packets' | 'kg';
  urgencyScore: number;
  compatibilityScore: number;
  fairnessScore: number;
  distanceKm: number;
  status: 'Proposed' | 'Accepted' | 'Pickup Assigned' | 'In Transit' | 'Completed' | 'Rejected';
  explanation: {
    categoryMatch: boolean;
    dietaryMatch: boolean;
    storageCompatible: boolean;
    timeFeasible: boolean;
    reasons: string[];
  };
  pickupLocation: LocationCoordinates;
  deliveryLocation: LocationCoordinates;
  createdAt: string;
}

export interface RouteWaypoint {
  nodeId: string;
  name: string;
  lat: number;
  lng: number;
  distanceFromPreviousKm: number;
}

export interface DeliveryRoute {
  totalDistanceKm: number;
  estimatedMinutes: number;
  waypoints: RouteWaypoint[];
  pathCoordinates: [number, number][];
  isSimulated: boolean;
}

export interface DeliveryAssignment {
  id: string;
  matchId: string;
  partnerId: string;
  partnerName: string;
  partnerPhone: string;
  pickupName: string;
  pickupLocation: LocationCoordinates;
  deliveryName: string;
  deliveryLocation: LocationCoordinates;
  foodName: string;
  quantity: number;
  unit: 'meals' | 'packets' | 'kg';
  status: 'Assigned' | 'En Route to Pickup' | 'Collected' | 'In Transit' | 'Delivered';
  route: DeliveryRoute;
  assignedAt: string;
  collectedAt?: string;
  deliveredAt?: string;
  donorConfirmed: boolean;
  receiverConfirmed: boolean;
}

export interface InAppNotification {
  id: string;
  userId?: string;
  targetRole?: UserRole | 'all';
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'emergency';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface AlgorithmExecutionLog {
  id: string;
  algorithmName: 'Greedy Urgency' | 'Hopcroft-Karp' | 'Capacity Bipartite' | '0/1 Knapsack' | 'Dijkstra Routing' | 'Emergency Dispatch';
  executionTimeMs: number;
  inputSize: number;
  outputCount: number;
  optimalityScore: number;
  details: Record<string, unknown>;
  timestamp: string;
}

export interface BenchmarkMetrics {
  algorithm: string;
  inputSize: number;
  executionTimeMs: number;
  memoryEstimateKb: number;
  matchesProduced: number;
  quantityAllocated: number;
  demandSatisfactionPct: number;
  avgDistanceKm: number;
  fairnessIndex: number;
}
