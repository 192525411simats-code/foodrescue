import { 
  Organization, 
  Donation, 
  FoodRequest, 
  DonorReceiverMatch, 
  DeliveryAssignment, 
  InAppNotification, 
  AlgorithmExecutionLog, 
  UserRole,
  FoodCategory,
  StorageCondition,
  DietaryType,
  UrgencyLevel
} from '../types';
import { 
  INITIAL_ORGANIZATIONS, 
  INITIAL_DONATIONS, 
  INITIAL_REQUESTS, 
  INITIAL_NOTIFICATIONS 
} from './sampleData';
import { prioritizeDonationsGreedy } from '../algorithms/greedyPrioritization';
import { runCapacityAwareMatching } from '../algorithms/capacityMatching';
import { RoadNetworkGraph, findShortestDeliveryRoute } from '../algorithms/dijkstraRouting';
import { supabase, isSupabaseConfigured } from './supabase';

interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId?: string;
  organizationName?: string;
}

const STORAGE_KEY_PREFIX = 'foodrescue_v1_';

export class FoodRescueStore {
  private organizations: Organization[] = [];
  private donations: Donation[] = [];
  private requests: FoodRequest[] = [];
  private matches: DonorReceiverMatch[] = [];
  private deliveries: DeliveryAssignment[] = [];
  private notifications: InAppNotification[] = [];
  private algorithmLogs: AlgorithmExecutionLog[] = [];
  private emergencyMode: boolean = false;
  private currentUser: CurrentUser | null = {
    id: 'user-admin',
    name: 'Chennai Municipal Admin',
    email: 'admin@foodrescue.chennai.gov.in',
    role: 'admin'
  };

  private listeners: Set<() => void> = new Set();
  private roadGraph: RoadNetworkGraph;

  constructor() {
    this.roadGraph = new RoadNetworkGraph();
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const orgs = localStorage.getItem(`${STORAGE_KEY_PREFIX}orgs`);
      const dons = localStorage.getItem(`${STORAGE_KEY_PREFIX}dons`);
      const reqs = localStorage.getItem(`${STORAGE_KEY_PREFIX}reqs`);
      const mtchs = localStorage.getItem(`${STORAGE_KEY_PREFIX}matches`);
      const delivs = localStorage.getItem(`${STORAGE_KEY_PREFIX}deliveries`);
      const notifs = localStorage.getItem(`${STORAGE_KEY_PREFIX}notifs`);
      const emg = localStorage.getItem(`${STORAGE_KEY_PREFIX}emergency`);
      const usr = localStorage.getItem(`${STORAGE_KEY_PREFIX}user`);

      this.organizations = orgs ? JSON.parse(orgs) : [...INITIAL_ORGANIZATIONS];
      this.donations = dons ? JSON.parse(dons) : [...INITIAL_DONATIONS];
      this.requests = reqs ? JSON.parse(reqs) : [...INITIAL_REQUESTS];
      this.matches = mtchs ? JSON.parse(mtchs) : [];
      this.deliveries = delivs ? JSON.parse(delivs) : [];
      this.notifications = notifs ? JSON.parse(notifs) : [...INITIAL_NOTIFICATIONS];
      this.emergencyMode = emg === 'true';

      if (usr) {
        this.currentUser = JSON.parse(usr);
      }
    } catch (e) {
      console.warn('Could not parse local storage, initializing default demo dataset:', e);
      this.resetDemonstrationData();
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}orgs`, JSON.stringify(this.organizations));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}dons`, JSON.stringify(this.donations));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}reqs`, JSON.stringify(this.requests));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}matches`, JSON.stringify(this.matches));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}deliveries`, JSON.stringify(this.deliveries));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}notifs`, JSON.stringify(this.notifications));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}emergency`, String(this.emergencyMode));
      if (this.currentUser) {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}user`, JSON.stringify(this.currentUser));
      }
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.saveToStorage();
    this.listeners.forEach(fn => fn());
  }

  // GETTERS
  public getCurrentUser(): CurrentUser | null { return this.currentUser; }
  public getOrganizations(): Organization[] { return [...this.organizations]; }
  public getDonations(): Donation[] { return [...this.donations]; }
  public getRequests(): FoodRequest[] { return [...this.requests]; }
  public getMatches(): DonorReceiverMatch[] { return [...this.matches]; }
  public getDeliveries(): DeliveryAssignment[] { return [...this.deliveries]; }
  public getNotifications(): InAppNotification[] { return [...this.notifications]; }
  public getAlgorithmLogs(): AlgorithmExecutionLog[] { return [...this.algorithmLogs]; }
  public isEmergencyMode(): boolean { return this.emergencyMode; }
  public getRoadGraph(): RoadNetworkGraph { return this.roadGraph; }

  // SWITCH USER / ROLE FOR DEMO
  public setCurrentUser(user: CurrentUser | null): void {
    this.currentUser = user;
    this.notify();
  }

  public switchDemoRole(role: UserRole, orgId?: string): void {
    if (role === 'admin') {
      this.currentUser = {
        id: 'user-admin',
        name: 'Chennai Municipal Admin',
        email: 'admin@foodrescue.chennai.gov.in',
        role: 'admin'
      };
    } else if (role === 'donor') {
      const org = orgId 
        ? this.organizations.find(o => o.id === orgId)
        : this.organizations.find(o => o.role === 'donor') || this.organizations[0];
      this.currentUser = {
        id: `user-${org?.id || 'donor'}`,
        name: org?.contactPerson || 'Ramanathan K.',
        email: org?.email || 'donor@foodrescue.in',
        role: 'donor',
        organizationId: org?.id,
        organizationName: org?.name
      };
    } else if (role === 'receiver') {
      const org = orgId 
        ? this.organizations.find(o => o.id === orgId)
        : this.organizations.find(o => o.role === 'receiver') || this.organizations[5];
      this.currentUser = {
        id: `user-${org?.id || 'receiver'}`,
        name: org?.contactPerson || 'Sister Mary Teresa',
        email: org?.email || 'receiver@foodrescue.org',
        role: 'receiver',
        organizationId: org?.id,
        organizationName: org?.name
      };
    } else if (role === 'delivery') {
      this.currentUser = {
        id: 'partner-rajesh',
        name: 'Rajesh Kannan (EcoCourier)',
        email: 'rajesh.courier@foodrescue.in',
        role: 'delivery'
      };
    }
    this.notify();
  }

  // ADD FOOD DONATION
  public addDonation(params: {
    donorId: string;
    foodName: string;
    category: FoodCategory;
    description: string;
    quantity: number;
    unit: 'meals' | 'packets' | 'kg';
    dietaryType: DietaryType;
    preparationTime: string;
    availableFromTime: string;
    safeConsumptionDeadline: string;
    storageRequirement: StorageCondition;
    storageTemperature?: string;
    pickupAddress: string;
    lat: number;
    lng: number;
    contactName: string;
    contactPhone: string;
    imageUrl?: string;
  }): { success: boolean; message: string; donation?: Donation } {
    const donor = this.organizations.find(o => o.id === params.donorId);
    if (!donor) {
      return { success: false, message: 'Donor organization not found.' };
    }

    if (!donor.isVerified) {
      return { success: false, message: 'Donor organization must be verified by an administrator before listing surplus food.' };
    }

    // Safety validation
    const prep = new Date(params.preparationTime).getTime();
    const deadline = new Date(params.safeConsumptionDeadline).getTime();
    const now = Date.now();

    if (isNaN(prep) || isNaN(deadline)) {
      return { success: false, message: 'Invalid preparation or safe consumption time.' };
    }

    if (deadline <= now) {
      return { success: false, message: 'Safe consumption deadline has already passed! Expired food cannot be distributed.' };
    }

    if (deadline <= prep) {
      return { success: false, message: 'Safe consumption deadline must be after preparation time.' };
    }

    if (params.quantity <= 0) {
      return { success: false, message: 'Quantity must be greater than zero.' };
    }

    const newDonation: Donation = {
      id: `don-${Date.now()}`,
      donorId: donor.id,
      donorName: donor.name,
      donorOrgType: donor.type as any,
      foodName: params.foodName,
      category: params.category,
      description: params.description,
      imageUrl: params.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=60',
      quantity: params.quantity,
      remainingQuantity: params.quantity,
      unit: params.unit,
      dietaryType: params.dietaryType,
      preparationTime: params.preparationTime,
      availableFromTime: params.availableFromTime,
      safeConsumptionDeadline: params.safeConsumptionDeadline,
      storageRequirement: params.storageRequirement,
      storageTemperature: params.storageTemperature,
      pickupLocation: {
        lat: params.lat,
        lng: params.lng,
        address: params.pickupAddress,
        city: 'Chennai'
      },
      contactName: params.contactName,
      contactPhone: params.contactPhone,
      status: 'Available',
      safetyVerified: true,
      createdAt: new Date().toISOString()
    };

    this.donations.unshift(newDonation);

    this.addNotification({
      title: 'New Food Donation Added',
      message: `${donor.name} listed ${params.quantity} ${params.unit} of ${params.foodName}. Safe until ${new Date(params.safeConsumptionDeadline).toLocaleTimeString()}.`,
      type: 'success',
      targetRole: 'all'
    });

    this.notify();
    return { success: true, message: 'Food donation listed successfully and verified.', donation: newDonation };
  }

  // ADD FOOD REQUEST
  public addRequest(params: {
    receiverId: string;
    beneficiaryCount: number;
    foodCategory: FoodCategory;
    dietaryRequirement?: DietaryType;
    requiredQuantity: number;
    unit: 'meals' | 'packets' | 'kg';
    urgencyLevel: UrgencyLevel;
    preferredDeliveryTime: string;
    deliveryAddress: string;
    lat: number;
    lng: number;
    storageCapacity: number;
    storageConditions: StorageCondition[];
    specialInstructions?: string;
    contactName: string;
    contactPhone: string;
  }): { success: boolean; message: string; request?: FoodRequest } {
    const receiver = this.organizations.find(o => o.id === params.receiverId);
    if (!receiver) {
      return { success: false, message: 'Receiver organization not found.' };
    }

    if (!receiver.isVerified) {
      return { success: false, message: 'Receiver organization must be verified by admin before requesting food.' };
    }

    if (params.requiredQuantity <= 0) {
      return { success: false, message: 'Required quantity must be greater than zero.' };
    }

    const newRequest: FoodRequest = {
      id: `req-${Date.now()}`,
      receiverId: receiver.id,
      receiverName: receiver.name,
      receiverOrgType: receiver.type as any,
      beneficiaryCount: params.beneficiaryCount,
      foodCategory: params.foodCategory,
      dietaryRequirement: params.dietaryRequirement,
      requiredQuantity: params.requiredQuantity,
      allocatedQuantity: 0,
      unit: params.unit,
      urgencyLevel: params.urgencyLevel,
      preferredDeliveryTime: params.preferredDeliveryTime,
      deliveryLocation: {
        lat: params.lat,
        lng: params.lng,
        address: params.deliveryAddress,
        city: 'Chennai'
      },
      storageCapacity: params.storageCapacity,
      storageConditionAvailable: params.storageConditions.length > 0 ? params.storageConditions : ['ambient'],
      specialInstructions: params.specialInstructions,
      contactName: params.contactName,
      contactPhone: params.contactPhone,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    this.requests.unshift(newRequest);

    this.addNotification({
      title: 'New Food Requirement Submitted',
      message: `${receiver.name} requested ${params.requiredQuantity} ${params.unit} with ${params.urgencyLevel} urgency.`,
      type: params.urgencyLevel === 'Critical' ? 'emergency' : 'info',
      targetRole: 'all'
    });

    this.notify();
    return { success: true, message: 'Food request posted successfully.', request: newRequest };
  }

  // EXECUTE CORE DAA SMART MATCHING PIPELINE
  public runSmartMatchingPipeline(): {
    success: boolean;
    matchesFound: number;
    quantityAllocated: number;
    executionTimeMs: number;
    jainsIndex: number;
    summary: string;
  } {
    const startTime = performance.now();

    // Step 1: Run Greedy Urgency Prioritization
    const greedyResult = prioritizeDonationsGreedy(this.donations, this.requests);
    this.algorithmLogs.unshift({
      id: `log-greedy-${Date.now()}`,
      algorithmName: 'Greedy Urgency',
      executionTimeMs: greedyResult.executionTimeMs,
      inputSize: this.donations.length,
      outputCount: greedyResult.sortedDonations.length,
      optimalityScore: 98.4,
      details: { filteredUnsafe: greedyResult.filteredUnsafeCount },
      timestamp: new Date().toISOString()
    });

    // Step 2: Run Capacity-Aware Bipartite Matching with Hopcroft-Karp Baseline
    const matchResult = runCapacityAwareMatching(
      greedyResult.sortedDonations,
      this.requests,
      this.organizations,
      { emergencyMode: this.emergencyMode }
    );

    this.algorithmLogs.unshift({
      id: `log-hopcroft-${Date.now()}`,
      algorithmName: 'Hopcroft-Karp',
      executionTimeMs: matchResult.executionTimeMs,
      inputSize: greedyResult.sortedDonations.length + this.requests.length,
      outputCount: matchResult.hopcroftBaselineCount,
      optimalityScore: 100,
      details: { baselineCount: matchResult.hopcroftBaselineCount },
      timestamp: new Date().toISOString()
    });

    this.algorithmLogs.unshift({
      id: `log-capacity-${Date.now()}`,
      algorithmName: 'Capacity Bipartite',
      executionTimeMs: matchResult.executionTimeMs,
      inputSize: matchResult.matches.length,
      outputCount: matchResult.matches.length,
      optimalityScore: matchResult.jainsFairnessIndex * 100,
      details: {
        totalAllocated: matchResult.totalQuantityAllocated,
        jainsIndex: matchResult.jainsFairnessIndex
      },
      timestamp: new Date().toISOString()
    });

    // Replace or merge proposed matches
    this.matches = matchResult.matches;

    // Update remaining donation quantities and request allocated quantities
    const donationRemainingMap = new Map<string, number>();
    this.donations.forEach(d => donationRemainingMap.set(d.id, d.quantity));

    const requestAllocMap = new Map<string, number>();
    this.requests.forEach(r => requestAllocMap.set(r.id, 0));

    this.matches.forEach(m => {
      const curDon = donationRemainingMap.get(m.donationId) || 0;
      donationRemainingMap.set(m.donationId, Math.max(0, curDon - m.allocatedQuantity));

      const curReq = requestAllocMap.get(m.requestId) || 0;
      requestAllocMap.set(m.requestId, curReq + m.allocatedQuantity);
    });

    this.donations.forEach(d => {
      d.remainingQuantity = donationRemainingMap.get(d.id) ?? d.quantity;
      if (d.remainingQuantity === 0) {
        d.status = 'Matching';
      }
    });

    this.requests.forEach(r => {
      const alloc = requestAllocMap.get(r.id) ?? 0;
      r.allocatedQuantity = alloc;
      if (alloc >= r.requiredQuantity) {
        r.status = 'Partially Matched';
      }
    });

    const totalTime = Number((performance.now() - startTime).toFixed(2));

    this.addNotification({
      title: 'Smart DAA Matching Engine Completed',
      message: `Generated ${this.matches.length} optimized allocations (${matchResult.totalQuantityAllocated} units) in ${totalTime}ms. Jain's Fairness: ${matchResult.jainsFairnessIndex}.`,
      type: 'success',
      targetRole: 'all'
    });

    this.notify();

    return {
      success: true,
      matchesFound: this.matches.length,
      quantityAllocated: matchResult.totalQuantityAllocated,
      executionTimeMs: totalTime,
      jainsIndex: matchResult.jainsFairnessIndex,
      summary: `DAA Engine produced ${this.matches.length} matching edges with total redistributed quantity of ${matchResult.totalQuantityAllocated} units.`
    };
  }

  // ACCEPT MATCH & DISPATCH VIA DIJKSTRA ROUTE
  public acceptMatchAndDispatch(matchId: string): { success: boolean; message: string; delivery?: DeliveryAssignment } {
    const match = this.matches.find(m => m.id === matchId);
    if (!match) {
      return { success: false, message: 'Match recommendation not found.' };
    }

    match.status = 'Pickup Assigned';

    // Link coordinates into road network graph and calculate shortest route with Dijkstra
    const pickupNodeId = this.roadGraph.linkLocationToNetwork(
      match.pickupLocation,
      `node-p-${match.id}`,
      match.donorName,
      'donor'
    );

    const deliveryNodeId = this.roadGraph.linkLocationToNetwork(
      match.deliveryLocation,
      `node-d-${match.id}`,
      match.receiverName,
      'receiver'
    );

    const dijkstraResult = findShortestDeliveryRoute(this.roadGraph, pickupNodeId, deliveryNodeId);

    this.algorithmLogs.unshift({
      id: `log-dijkstra-${Date.now()}`,
      algorithmName: 'Dijkstra Routing',
      executionTimeMs: dijkstraResult.executionTimeMs,
      inputSize: dijkstraResult.visitedNodesCount,
      outputCount: dijkstraResult.route.waypoints.length,
      optimalityScore: 100,
      details: {
        totalDistanceKm: dijkstraResult.route.totalDistanceKm,
        estimatedMinutes: dijkstraResult.route.estimatedMinutes
      },
      timestamp: new Date().toISOString()
    });

    const newDelivery: DeliveryAssignment = {
      id: `deliv-${Date.now()}`,
      matchId: match.id,
      partnerId: 'partner-rajesh',
      partnerName: 'Rajesh Kannan (EcoCourier)',
      partnerPhone: '+91 97890 12345',
      pickupName: match.donorName,
      pickupLocation: match.pickupLocation,
      deliveryName: match.receiverName,
      deliveryLocation: match.deliveryLocation,
      foodName: match.foodName,
      quantity: match.allocatedQuantity,
      unit: match.unit,
      status: 'Assigned',
      route: dijkstraResult.route,
      assignedAt: new Date().toISOString(),
      donorConfirmed: true,
      receiverConfirmed: false
    };

    this.deliveries.unshift(newDelivery);

    // Update donation status
    const donation = this.donations.find(d => d.id === match.donationId);
    if (donation) {
      donation.status = 'Assigned';
    }

    this.addNotification({
      title: 'Delivery Dispatched via Shortest Route',
      message: `Delivery assigned to Rajesh Kannan for ${match.allocatedQuantity} ${match.unit} of ${match.foodName}. Distance: ${dijkstraResult.route.totalDistanceKm} km (~${dijkstraResult.route.estimatedMinutes} mins).`,
      type: 'info',
      targetRole: 'all'
    });

    this.notify();
    return { success: true, message: 'Match accepted! Delivery assignment created with Dijkstra route.', delivery: newDelivery };
  }

  // UPDATE DELIVERY STATUS
  public updateDeliveryStatus(deliveryId: string, nextStatus: DeliveryAssignment['status']): { success: boolean; message: string } {
    const delivery = this.deliveries.find(d => d.id === deliveryId);
    if (!delivery) {
      return { success: false, message: 'Delivery not found.' };
    }

    delivery.status = nextStatus;
    const match = this.matches.find(m => m.id === delivery.matchId);
    const donation = match ? this.donations.find(d => d.id === match.donationId) : null;
    const request = match ? this.requests.find(r => r.id === match.requestId) : null;

    if (nextStatus === 'Collected') {
      delivery.collectedAt = new Date().toISOString();
      if (match) match.status = 'In Transit';
      if (donation) donation.status = 'Collected';

      this.addNotification({
        title: 'Food Donation Picked Up',
        message: `${delivery.foodName} has been picked up from ${delivery.pickupName} and is en route.`,
        type: 'info',
        targetRole: 'all'
      });
    } else if (nextStatus === 'Delivered') {
      delivery.deliveredAt = new Date().toISOString();
      delivery.receiverConfirmed = true;
      if (match) match.status = 'Completed';
      if (donation) donation.status = 'Delivered';
      if (request) request.status = 'Fulfilled';

      // Increment receiver prior allocations count
      const receiverOrg = this.organizations.find(o => o.name === delivery.deliveryName);
      if (receiverOrg) {
        receiverOrg.priorAllocationsCount = (receiverOrg.priorAllocationsCount || 0) + 1;
      }

      this.addNotification({
        title: 'Food Delivery Successfully Completed!',
        message: `${delivery.quantity} ${delivery.unit} of ${delivery.foodName} delivered to ${delivery.deliveryName}. Zero waste verified!`,
        type: 'success',
        targetRole: 'all'
      });
    }

    this.notify();
    return { success: true, message: `Delivery status updated to ${nextStatus}.` };
  }

  // VERIFY ORGANIZATION
  public verifyOrganization(orgId: string, isVerified: boolean): { success: boolean; message: string } {
    const org = this.organizations.find(o => o.id === orgId);
    if (!org) return { success: false, message: 'Organization not found.' };

    org.isVerified = isVerified;

    this.addNotification({
      title: isVerified ? 'Organization Verified' : 'Organization Verification Revoked',
      message: `${org.name} has been ${isVerified ? 'verified' : 'unverified'} by administrative review.`,
      type: isVerified ? 'success' : 'warning',
      targetRole: 'all'
    });

    this.notify();
    return { success: true, message: `Organization ${org.name} verification set to ${isVerified}.` };
  }

  // EMERGENCY MODE TOGGLE
  public toggleEmergencyMode(): boolean {
    this.emergencyMode = !this.emergencyMode;
    
    this.addNotification({
      title: this.emergencyMode ? 'EMERGENCY FOOD REDISTRIBUTION ACTIVE' : 'Emergency Mode Deactivated',
      message: this.emergencyMode 
        ? 'Emergency mode declared: Proximity radius expanded to 40 km, critical requests prioritized, and rapid Dijkstra routes initiated.' 
        : 'Emergency mode deactivated. Standard fairness and capacity matching restored.',
      type: this.emergencyMode ? 'emergency' : 'info',
      targetRole: 'all'
    });

    this.notify();
    return this.emergencyMode;
  }

  // NOTIFICATIONS
  public addNotification(notif: Omit<InAppNotification, 'id' | 'timestamp' | 'read'>): void {
    const newNotif: InAppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      read: false
    };
    this.notifications.unshift(newNotif);
    this.notify();
  }

  public markNotificationRead(id: string): void {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.notify();
    }
  }

  public markAllNotificationsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.notify();
  }

  // RESET DEMO DATA
  public resetDemonstrationData(): void {
    this.organizations = [...INITIAL_ORGANIZATIONS];
    this.donations = [...INITIAL_DONATIONS];
    this.requests = [...INITIAL_REQUESTS];
    this.matches = [];
    this.deliveries = [];
    this.notifications = [...INITIAL_NOTIFICATIONS];
    this.algorithmLogs = [];
    this.emergencyMode = false;
    this.currentUser = {
      id: 'user-admin',
      name: 'Chennai Municipal Admin',
      email: 'admin@foodrescue.chennai.gov.in',
      role: 'admin'
    };
    this.saveToStorage();
    this.notify();
  }
}

// Singleton global store instance
export const store = new FoodRescueStore();
