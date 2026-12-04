/**
 * Hopcroft–Karp Algorithm for Maximum Cardinality Bipartite Matching
 * 
 * Theoretical Complexity: O(E * sqrt(V))
 * Where:
 *   V = |U| + |V| (total nodes: donors + receivers)
 *   E = number of compatible edges between donors and receivers
 * 
 * Works by repeatedly finding a maximal set of vertex-disjoint shortest augmenting paths
 * using Breadth-First Search (BFS) and augmenting them using Depth-First Search (DFS).
 */

export interface BipartiteGraphNode {
  id: string;
  name: string;
  type: 'donor' | 'receiver';
  metadata?: Record<string, unknown>;
}

export interface BipartiteEdge {
  donorIndex: number;
  receiverIndex: number;
  weight: number; // Compatibility score or distance weight
  details: {
    categoryMatch: boolean;
    dietaryMatch: boolean;
    storageCompatible: boolean;
    distanceKm: number;
    reasons: string[];
  };
}

export interface HopcroftKarpResult {
  matches: {
    donorNode: BipartiteGraphNode;
    receiverNode: BipartiteGraphNode;
    donorIndex: number;
    receiverIndex: number;
    compatibilityScore: number;
    edgeDetails: BipartiteEdge['details'];
  }[];
  totalMatches: number;
  unmatchedDonors: BipartiteGraphNode[];
  unmatchedReceivers: BipartiteGraphNode[];
  executionTimeMs: number;
  augmentingPathRounds: number;
  bfsDfsSteps: number;
  theoreticalComplexity: string;
}

export class HopcroftKarpMatcher {
  private uNodes: BipartiteGraphNode[]; // Donors
  private vNodes: BipartiteGraphNode[]; // Receivers
  private adj: number[][]; // adj[u] = array of v indices connected to u
  private edgeMap: Map<string, BipartiteEdge>;
  private pairU: number[]; // pairU[u] = v matched with u, or -1 if free
  private pairV: number[]; // pairV[v] = u matched with v, or -1 if free
  private dist: number[];  // distances in BFS level graph
  private readonly INF = 1e9;
  private stepCount = 0;
  private rounds = 0;

  constructor(uNodes: BipartiteGraphNode[], vNodes: BipartiteGraphNode[]) {
    this.uNodes = uNodes;
    this.vNodes = vNodes;
    this.adj = Array.from({ length: uNodes.length }, () => []);
    this.edgeMap = new Map();
    this.pairU = new Array(uNodes.length).fill(-1);
    this.pairV = new Array(vNodes.length).fill(-1);
    this.dist = new Array(uNodes.length + 1).fill(this.INF);
  }

  /**
   * Adds an edge from donor u to receiver v if compatible
   */
  public addEdge(donorIndex: number, receiverIndex: number, weight: number, details: BipartiteEdge['details']): void {
    if (donorIndex >= 0 && donorIndex < this.uNodes.length && receiverIndex >= 0 && receiverIndex < this.vNodes.length) {
      this.adj[donorIndex].push(receiverIndex);
      this.edgeMap.set(`${donorIndex}-${receiverIndex}`, {
        donorIndex,
        receiverIndex,
        weight,
        details
      });
    }
  }

  /**
   * Breadth-First Search (BFS): Builds level graph and checks if an augmenting path exists
   */
  private bfs(): boolean {
    const queue: number[] = [];

    // Push all unmatched donor vertices into queue with distance 0
    for (let u = 0; u < this.uNodes.length; u++) {
      if (this.pairU[u] === -1) {
        this.dist[u] = 0;
        queue.push(u);
      } else {
        this.dist[u] = this.INF;
      }
    }

    // Distance to virtual dummy sink node (represented by index uNodes.length)
    this.dist[this.uNodes.length] = this.INF;

    while (queue.length > 0) {
      const u = queue.shift()!;
      this.stepCount++;

      if (this.dist[u] < this.dist[this.uNodes.length]) {
        for (const v of this.adj[u]) {
          const matchedU = this.pairV[v];
          const nextDistNode = matchedU === -1 ? this.uNodes.length : matchedU;

          if (this.dist[nextDistNode] === this.INF) {
            this.dist[nextDistNode] = this.dist[u] + 1;
            if (matchedU !== -1) {
              queue.push(matchedU);
            }
          }
        }
      }
    }

    // Returns true if there is an augmenting path to the virtual sink
    return this.dist[this.uNodes.length] !== this.INF;
  }

  /**
   * Depth-First Search (DFS): Finds maximal set of vertex-disjoint shortest augmenting paths
   */
  private dfs(u: number): boolean {
    this.stepCount++;
    for (const v of this.adj[u]) {
      const matchedU = this.pairV[v];
      const nextDistNode = matchedU === -1 ? this.uNodes.length : matchedU;

      if (this.dist[nextDistNode] === this.dist[u] + 1) {
        if (matchedU === -1 || this.dfs(matchedU)) {
          this.pairV[v] = u;
          this.pairU[u] = v;
          return true;
        }
      }
    }

    this.dist[u] = this.INF;
    return false;
  }

  /**
   * Executes Hopcroft-Karp algorithm
   */
  public solve(): HopcroftKarpResult {
    const startTime = performance.now();
    this.stepCount = 0;
    this.rounds = 0;
    this.pairU.fill(-1);
    this.pairV.fill(-1);

    let matchingCount = 0;

    // While there is an augmenting path (BFS), find vertex-disjoint paths (DFS)
    while (this.bfs()) {
      this.rounds++;
      for (let u = 0; u < this.uNodes.length; u++) {
        if (this.pairU[u] === -1 && this.dfs(u)) {
          matchingCount++;
        }
      }
    }

    const matches: HopcroftKarpResult['matches'] = [];
    const unmatchedDonors: BipartiteGraphNode[] = [];
    const unmatchedReceivers: BipartiteGraphNode[] = [];

    for (let u = 0; u < this.uNodes.length; u++) {
      const v = this.pairU[u];
      if (v !== -1) {
        const edge = this.edgeMap.get(`${u}-${v}`);
        matches.push({
          donorNode: this.uNodes[u],
          receiverNode: this.vNodes[v],
          donorIndex: u,
          receiverIndex: v,
          compatibilityScore: edge ? edge.weight : 85,
          edgeDetails: edge?.details || {
            categoryMatch: true,
            dietaryMatch: true,
            storageCompatible: true,
            distanceKm: 4.5,
            reasons: ['Direct Hopcroft-Karp augmenting path match']
          }
        });
      } else {
        unmatchedDonors.push(this.uNodes[u]);
      }
    }

    for (let v = 0; v < this.vNodes.length; v++) {
      if (this.pairV[v] === -1) {
        unmatchedReceivers.push(this.vNodes[v]);
      }
    }

    const endTime = performance.now();

    return {
      matches,
      totalMatches: matchingCount,
      unmatchedDonors,
      unmatchedReceivers,
      executionTimeMs: Number((endTime - startTime).toFixed(3)),
      augmentingPathRounds: this.rounds,
      bfsDfsSteps: this.stepCount,
      theoreticalComplexity: 'O(|E| * sqrt(|V|))'
    };
  }
}
