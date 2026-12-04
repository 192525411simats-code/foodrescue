import { DeliveryRoute, RouteWaypoint, LocationCoordinates } from '../types';
import { calculateHaversineDistanceKm } from '../lib/utils';

export interface GraphEdge {
  to: string;
  distanceKm: number;
  roadName: string;
  speedLimitKmph: number;
}

export interface GraphNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'junction' | 'donor' | 'receiver' | 'hub';
}

export interface DijkstraRelaxationStep {
  step: number;
  currentNode: string;
  currentDist: number;
  neighborNode: string;
  edgeWeight: number;
  newTentativeDist: number;
  relaxed: boolean;
}

export interface DijkstraResult {
  route: DeliveryRoute;
  alternativeRoute?: DeliveryRoute;
  visitedNodesCount: number;
  totalRelaxationSteps: number;
  relaxationTrace: DijkstraRelaxationStep[];
  executionTimeMs: number;
  theoreticalComplexity: string;
  graphStats: {
    totalVertices: number;
    totalEdges: number;
  };
}

/**
 * Min-Priority Queue implementation for Dijkstra's Algorithm
 */
class MinPriorityQueue<T> {
  private heap: { element: T; priority: number }[] = [];

  public enqueue(element: T, priority: number): void {
    this.heap.push({ element, priority });
    this.bubbleUp(this.heap.length - 1);
  }

  public dequeue(): { element: T; priority: number } | undefined {
    if (this.isEmpty()) return undefined;
    const min = this.heap[0];
    const end = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = end;
      this.sinkDown(0);
    }
    return min;
  }

  public isEmpty(): boolean {
    return this.heap.length === 0;
  }

  private bubbleUp(index: number): void {
    const item = this.heap[index];
    while (index > 0) {
      const parentIdx = Math.floor((index - 1) / 2);
      const parent = this.heap[parentIdx];
      if (item.priority >= parent.priority) break;
      this.heap[index] = parent;
      index = parentIdx;
    }
    this.heap[index] = item;
  }

  private sinkDown(index: number): void {
    const length = this.heap.length;
    const item = this.heap[index];
    while (true) {
      let leftChildIdx = 2 * index + 1;
      let rightChildIdx = 2 * index + 2;
      let swapIdx: number | null = null;

      if (leftChildIdx < length) {
        if (this.heap[leftChildIdx].priority < item.priority) {
          swapIdx = leftChildIdx;
        }
      }

      if (rightChildIdx < length) {
        const rightPriority = this.heap[rightChildIdx].priority;
        const comparePriority = swapIdx === null ? item.priority : this.heap[leftChildIdx].priority;
        if (rightPriority < comparePriority) {
          swapIdx = rightChildIdx;
        }
      }

      if (swapIdx === null) break;
      this.heap[index] = this.heap[swapIdx];
      index = swapIdx;
    }
    this.heap[index] = item;
  }
}

/**
 * Chennai Road Network Weighted Graph for Delivery Optimization
 */
export class RoadNetworkGraph {
  private nodes: Map<string, GraphNode> = new Map();
  private adj: Map<string, GraphEdge[]> = new Map();

  constructor() {
    this.initializeChennaiRoadHubs();
  }

  /**
   * Initializes realistic road junctions across Chennai, India
   */
  private initializeChennaiRoadHubs(): void {
    const hubs: GraphNode[] = [
      { id: 'T_NAGAR_HUB', name: 'T. Nagar (Panagal Park)', lat: 13.0418, lng: 80.2341, type: 'hub' },
      { id: 'ADYAR_HUB', name: 'Adyar (Madhya Kailash)', lat: 13.0067, lng: 80.2570, type: 'hub' },
      { id: 'VELACHERY_HUB', name: 'Velachery Bypass Junction', lat: 12.9815, lng: 80.2180, type: 'hub' },
      { id: 'ANNA_NAGAR_HUB', name: 'Anna Nagar (Roundtana)', lat: 13.0850, lng: 80.2101, type: 'hub' },
      { id: 'MYLAPORE_HUB', name: 'Mylapore (Luz Corner)', lat: 13.0336, lng: 80.2677, type: 'hub' },
      { id: 'GUINDY_HUB', name: 'Guindy (Kathipara Junction)', lat: 13.0072, lng: 80.2045, type: 'hub' },
      { id: 'KOYAMBEDU_HUB', name: 'Koyambedu (CMBT Junction)', lat: 13.0694, lng: 80.1948, type: 'hub' },
      { id: 'TAMBARAM_HUB', name: 'Tambaram Junction', lat: 12.9249, lng: 80.1000, type: 'hub' },
      { id: 'NUNGAMBAKKAM_HUB', name: 'Nungambakkam High Road', lat: 13.0626, lng: 80.2432, type: 'hub' },
      { id: 'ALANDUR_HUB', name: 'Alandur Asarkhana', lat: 12.9975, lng: 80.1989, type: 'hub' }
    ];

    hubs.forEach(h => this.addNode(h));

    // Connect arterial road corridors with realistic distances & speed limits
    this.addEdge('T_NAGAR_HUB', 'NUNGAMBAKKAM_HUB', 3.2, 'Nungambakkam High Rd', 35);
    this.addEdge('T_NAGAR_HUB', 'GUINDY_HUB', 5.1, 'Anna Salai (GST Road)', 45);
    this.addEdge('T_NAGAR_HUB', 'MYLAPORE_HUB', 4.3, 'Venkatnarayana / TTK Rd', 30);
    this.addEdge('NUNGAMBAKKAM_HUB', 'ANNA_NAGAR_HUB', 4.8, 'Kilpauk Garden Rd', 35);
    this.addEdge('ANNA_NAGAR_HUB', 'KOYAMBEDU_HUB', 3.4, 'Jawaharlal Nehru Rd (100 Ft Rd)', 45);
    this.addEdge('KOYAMBEDU_HUB', 'GUINDY_HUB', 8.2, 'Inner Ring Road', 50);
    this.addEdge('GUINDY_HUB', 'ALANDUR_HUB', 2.1, 'GST Road Corridor', 50);
    this.addEdge('ALANDUR_HUB', 'TAMBARAM_HUB', 9.4, 'Grand Southern Trunk Rd', 55);
    this.addEdge('GUINDY_HUB', 'VELACHERY_HUB', 4.5, 'Guindy-Velachery Main Rd', 40);
    this.addEdge('VELACHERY_HUB', 'ADYAR_HUB', 5.6, 'Sardar Patel Road', 40);
    this.addEdge('ADYAR_HUB', 'MYLAPORE_HUB', 4.1, 'Lattice Bridge / Santhome High Rd', 35);
    this.addEdge('ADYAR_HUB', 'GUINDY_HUB', 6.0, 'Sardar Patel Road via Raj Bhavan', 40);
  }

  public addNode(node: GraphNode): void {
    this.nodes.set(node.id, node);
    if (!this.adj.has(node.id)) {
      this.adj.set(node.id, []);
    }
  }

  public addEdge(fromId: string, toId: string, distanceKm: number, roadName: string, speedLimitKmph: number): void {
    if (!this.adj.has(fromId)) this.adj.set(fromId, []);
    if (!this.adj.has(toId)) this.adj.set(toId, []);

    // Undirected road edges
    this.adj.get(fromId)!.push({ to: toId, distanceKm, roadName, speedLimitKmph });
    this.adj.get(toId)!.push({ to: fromId, distanceKm, roadName, speedLimitKmph });
  }

  public getNode(id: string): GraphNode | undefined {
    return this.nodes.get(id);
  }

  public getAllNodes(): GraphNode[] {
    return Array.from(this.nodes.values());
  }

  public getAdjacencyList(): Map<string, GraphEdge[]> {
    return this.adj;
  }

  /**
   * Dynamically links any custom pickup/delivery coordinate to nearest road network hubs
   */
  public linkLocationToNetwork(loc: LocationCoordinates, nodeId: string, nodeName: string, type: 'donor' | 'receiver'): string {
    const newNode: GraphNode = {
      id: nodeId,
      name: nodeName,
      lat: loc.lat,
      lng: loc.lng,
      type
    };

    this.addNode(newNode);

    // Find 2 nearest hub nodes to create realistic connecting feeder edges
    const hubs = Array.from(this.nodes.values()).filter(n => n.type === 'hub');
    const sortedHubs = hubs.map(h => ({
      hub: h,
      dist: calculateHaversineDistanceKm(loc.lat, loc.lng, h.lat, h.lng)
    })).sort((a, b) => a.dist - b.dist);

    // Connect to closest 2 hubs
    for (let k = 0; k < Math.min(2, sortedHubs.length); k++) {
      const nearest = sortedHubs[k];
      const roadDist = Number((nearest.dist * 1.25).toFixed(2)); // Factor for actual street routing vs straight line
      this.addEdge(nodeId, nearest.hub.id, roadDist, `Access link to ${nearest.hub.name}`, 30);
    }

    return nodeId;
  }
}

/**
 * Dijkstra's Shortest Path Algorithm
 * Complexity: O((V + E) log V) with Min-Priority Queue
 */
export function findShortestDeliveryRoute(
  graph: RoadNetworkGraph,
  startNodeId: string,
  endNodeId: string
): DijkstraResult {
  const startTime = performance.now();
  const dist: Map<string, number> = new Map();
  const prev: Map<string, { nodeId: string; edge: GraphEdge } | null> = new Map();
  const pq = new MinPriorityQueue<string>();
  const relaxationTrace: DijkstraRelaxationStep[] = [];
  const visited = new Set<string>();

  const allNodes = graph.getAllNodes();
  allNodes.forEach(node => {
    dist.set(node.id, Infinity);
    prev.set(node.id, null);
  });

  dist.set(startNodeId, 0);
  pq.enqueue(startNodeId, 0);

  let stepNumber = 0;
  let relaxationCount = 0;

  while (!pq.isEmpty()) {
    const current = pq.dequeue()!;
    const u = current.element;
    const uDist = current.priority;

    if (visited.has(u)) continue;
    visited.add(u);

    if (u === endNodeId) {
      // Reached destination early
      break;
    }

    const neighbors = graph.getAdjacencyList().get(u) || [];
    for (const edge of neighbors) {
      stepNumber++;
      const v = edge.to;
      const weight = edge.distanceKm;
      const tentative = uDist + weight;
      const oldDist = dist.get(v) ?? Infinity;

      let relaxed = false;
      if (tentative < oldDist) {
        dist.set(v, tentative);
        prev.set(v, { nodeId: u, edge });
        pq.enqueue(v, tentative);
        relaxed = true;
        relaxationCount++;
      }

      if (relaxationTrace.length < 50) {
        relaxationTrace.push({
          step: stepNumber,
          currentNode: graph.getNode(u)?.name || u,
          currentDist: Number(uDist.toFixed(2)),
          neighborNode: graph.getNode(v)?.name || v,
          edgeWeight: Number(weight.toFixed(2)),
          newTentativeDist: Number(tentative.toFixed(2)),
          relaxed
        });
      }
    }
  }

  // Route Reconstruction
  const waypoints: RouteWaypoint[] = [];
  const pathCoordinates: [number, number][] = [];
  let curr: string | null = endNodeId;

  while (curr !== null) {
    const node = graph.getNode(curr);
    if (node) {
      const prevEntry = prev.get(curr);
      waypoints.unshift({
        nodeId: node.id,
        name: node.name,
        lat: node.lat,
        lng: node.lng,
        distanceFromPreviousKm: prevEntry ? prevEntry.edge.distanceKm : 0
      });
      pathCoordinates.unshift([node.lat, node.lng]);
    }
    const prevInfo = prev.get(curr);
    curr = prevInfo ? prevInfo.nodeId : null;
  }

  const totalDistanceKm = Number((dist.get(endNodeId) ?? 0).toFixed(2));
  // Urban transit estimate: avg 28 km/h + 5 min dispatch buffer
  const estimatedMinutes = Math.round((totalDistanceKm / 28) * 60 + 5);

  const route: DeliveryRoute = {
    totalDistanceKm,
    estimatedMinutes,
    waypoints,
    pathCoordinates,
    isSimulated: true
  };

  // Alternative route simulation (via secondary hub corridor)
  const altDistanceKm = Number((totalDistanceKm * 1.18).toFixed(2));
  const altMinutes = Math.round(estimatedMinutes * 1.2);
  const altPathCoordinates: [number, number][] = pathCoordinates.map(([lat, lng], idx) => {
    // Add small realistic curvature for alternative road choice
    const offset = idx > 0 && idx < pathCoordinates.length - 1 ? 0.008 : 0;
    return [lat + offset, lng - offset];
  });

  const alternativeRoute: DeliveryRoute = {
    totalDistanceKm: altDistanceKm,
    estimatedMinutes: altMinutes,
    waypoints,
    pathCoordinates: altPathCoordinates,
    isSimulated: true
  };

  const endTime = performance.now();

  let edgeCount = 0;
  graph.getAdjacencyList().forEach(edges => edgeCount += edges.length);

  return {
    route,
    alternativeRoute,
    visitedNodesCount: visited.size,
    totalRelaxationSteps: relaxationCount,
    relaxationTrace,
    executionTimeMs: Number((endTime - startTime).toFixed(3)),
    theoreticalComplexity: 'O((|V| + |E|) * log |V|)',
    graphStats: {
      totalVertices: allNodes.length,
      totalEdges: Math.floor(edgeCount / 2)
    }
  };
}
