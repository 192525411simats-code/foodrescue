# FoodRescue – Intelligent Food Redistribution & DAA Framework

> **Design and Development of an Intelligent Algorithmic Framework for Optimized Food Donation Matching, Fair Allocation, and Route Planning**

---

## 1. Project Overview

**FoodRescue** is a professional, modern, full-stack platform that bridges commercial food surplus (restaurants, hotels, bakeries, supermarkets, college canteens, catering services) with verified charitable organizations (NGOs, orphanages, old-age homes, homeless shelters, community kitchens, and food banks).

The platform applies **Design and Analysis of Algorithms (DAA)** principles to optimize food redistribution:
1. **Food Donation Urgency Prioritization** (Greedy Algorithm – $O(n \log n)$)
2. **Donor-to-Receiver Matching** (Hopcroft–Karp Bipartite Matching – $O(|E| \sqrt{|V|})$ & Capacity-Aware Multi-Quantity Matching)
3. **Fair Food Quantity Allocation** (0/1 Knapsack Dynamic Programming – $O(n \cdot W)$)
4. **Delivery Route Optimization** (Dijkstra's Shortest Path Algorithm – $O((|V| + |E|) \log |V|)$)
5. **Fairness Re-balancing** (Jain's Fairness Index $J \ge 0.75$)
6. **Emergency Distribution Mode** (Disaster & Rapid Dispatch Protocol)

### SDG Alignment
- **SDG 2: Zero Hunger** – Direct redistribution of meals to orphanages and shelters.
- **SDG 12: Responsible Consumption and Production** – Halving per capita food waste at retail and consumer levels.
- **SDG 11: Sustainable Cities and Communities** – Resilient urban food recovery networks in metropolitan areas.
- **SDG 17: Partnerships for the Goals** – Cross-sector coordination between hospitality, civil society, and civic agencies.

---

## 2. Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS (White/Light-Grey SaaS theme, Dark Navy primary `#0F172A`, Sustainability Emerald Green `#059669`)
- **Icons**: Lucide React
- **Geospatial & Maps**: Leaflet + OpenStreetMap tiles with custom SVG marker pins and polyline routes
- **Charts & Data Visualization**: Recharts (Execution Latency Bar Charts, Memory Footprint, Category Composition, Weekly Redistribution Trends)
- **Backend & Database**: Supabase (PostgreSQL 15, Row Level Security, Realtime, Triggers) + High-Performance Local Sandbox Store
- **Algorithm Engine**: Pure TypeScript with mathematical proofs and complexity models

---

## 3. Core DAA Algorithmic Framework

### Algorithm 1: Greedy Algorithm – Donation Urgency Prioritization
- **Purpose**: Order surplus donations so that the most perishable, time-critical food is matched and collected first.
- **Mathematical Model**:
  $$U = w_t \cdot f_{\text{time}}(\Delta t) + w_q \cdot \log_{10}(Q + 1) + w_c \cdot C_{\text{cat}}$$
- **Food Safety Gate**: Automatically filters expired food ($\Delta t \le 0$) and unverified donations.
- **Complexity**: $O(n \log n)$ comparison sort.

### Algorithm 2: Hopcroft–Karp Bipartite Graph Matching
- **Purpose**: Compute maximum cardinality 1-to-1 matching baseline between donors $U$ and receivers $V$.
- **Edge Conditions**: Compatible food category, dietary constraints (veg/non-veg), storage compatibility, distance within threshold ($\le 25\text{ km}$), and feasible delivery window.
- **Algorithm Flow**: Alternating BFS to find augmenting path lengths + DFS to extract vertex-disjoint paths.
- **Complexity**: $O(|E| \sqrt{|V|})$.
- **Multi-Quantity Capacity Extension**: Dynamically satisfies multi-unit requests from donor surpluses.

### Algorithm 3: 0/1 Knapsack Dynamic Programming
- **Purpose**: Pack non-splittable donation bundles into delivery vehicle or shelter capacity $W$ to maximize nutritional/beneficiary priority value.
- **Recurrence Relation**:
  $$dp[i][w] = \begin{cases} dp[i-1][w] & \text{if } w_i > w \\ \max(dp[i-1][w], dp[i-1][w - w_i] + v_i) & \text{if } w_i \le w \end{cases}$$
- **Complexity**: $O(n \cdot W)$ time and space. Backtracks selected items.

### Algorithm 4: Dijkstra's Algorithm – Shortest Delivery Route
- **Purpose**: Calculate fastest road corridor between donor pickup and receiver delivery locations over the Chennai arterial road network graph.
- **Implementation**: Min-Priority Queue (Binary Heap) with graph relaxation and waypoint path reconstruction.
- **Complexity**: $O((|V| + |E|) \log |V|)$.

### Fair Distribution Engine
- Computes **Jain's Fairness Index**:
  $$J(x_1, \dots, x_n) = \frac{\left(\sum x_i\right)^2}{n \sum x_i^2}$$
- Weighted deficit balancing ensures smaller NGOs receive fair share regardless of large NGO request volumes.

---

## 4. User Roles & Capabilities

1. **Food Donor** (ABC Restaurant, Green Hotel, Fresh Bakery, College Canteen, City Catering)
   - List surplus food with mandatory preparation time and safe-consumption deadline.
   - Live visual countdown timer on all food items.
   - Track matched receiver and pickup dispatch.

2. **Food Receiver** (Hope Orphanage, Helping Hands NGO, Care Shelter, Community Kitchen, Elder Care Home)
   - Post beneficiary food requirements with urgency levels (Critical, High, Medium, Normal).
   - View recommended surplus food donations with compatibility scores.
   - Track delivery lifecycle: *Matched → Assigned → Collected → Delivered*.

3. **Delivery Partner** (Rajesh Kannan – EcoCourier)
   - View pickup and delivery coordinates on OpenStreetMap.
   - Inspect Dijkstra shortest route waypoints, estimated travel distance, and duration.
   - Update delivery status (*Start Transit → Confirm Collected → Confirm Delivered*).

4. **Administrator** (Chennai Municipal Administration)
   - Audit FSSAI & NGO registration credentials.
   - Verify or revoke donor and receiver participation.
   - Monitor real-time DAA algorithm execution logs, latencies, and optimality scores.

---

## 5. PostgreSQL & Supabase Database Architecture

The application includes a production-ready SQL migration script located at `src/sql/schema.sql`:

1. `profiles`
2. `organizations`
3. `donations`
4. `food_requests`
5. `donor_receiver_matches`
6. `allocations`
7. `deliveries`
8. `delivery_partners`
9. `notifications`
10. `admin_verifications`
11. `donation_history`
12. `algorithm_execution_logs`

### Setting up Supabase:
1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and paste the contents of `src/sql/schema.sql`.
3. In the FoodRescue web app, go to **Settings & Supabase**, paste your **Project URL** and **Anon Key**, and click **Test Connection**.

---

## 6. How to Run the Project

### Prerequisites
Node.js (v18+) and npm.

### Development Mode
```bash
cd "C:\Users\anush\.gemini\antigravity\scratch\foodrescue"
npm run dev
```

### Production Build & Preview
```bash
npm run build
npm run preview
```

### Automated DAA Test Suite
All 18 algorithmic and workflow tests can be run anytime:
- Greedy Prioritization test
- Hopcroft-Karp augmenting paths test
- 0/1 Knapsack capacity bound and DP table test
- Dijkstra shortest path and route reconstruction test
- Capacity-aware fair matching pipeline test

---

# Current Implementation Guide (FastAPI + SQLite)

## Architecture

- Frontend: React 18, TypeScript, Vite, Tailwind CSS, Lucide, Recharts
- Backend: Python 3.11, FastAPI, SQLAlchemy, Pydantic
- Database: SQLite at `database/foodrescue.db`
- Authentication: bcrypt password hashing and JWT bearer tokens
- Frontend API client: `src/lib/api.ts`
- Backend entry point: `backend/app/main.py`
- Swagger documentation: `http://127.0.0.1:8000/docs`

## Installed Database Tables

- users
- ngo_profiles
- volunteer_profiles
- food_donations
- food_requests
- food_allocations
- delivery_assignments
- delivery_tracking
- qr_verifications
- notifications
- audit_logs

## Food Status Flow

`created → safety_check → available → matched → accepted → volunteer_assigned → picked_up → delivered`

Other states include `rejected`, `cancelled`, `expired`, and `failed`.

## Safety Boundary

Automated checks validate preparation time, safe-consumption deadline, positive quantity, storage details, and suspicious food-condition language. The system does not guarantee food safety and requires appropriate human verification.

## Development Setup

### Backend

```powershell
cd "C:\Users\anush\.gemini\antigravity\scratch\foodrescue\backend"
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe seed_admin.py
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Development admin:

- Email: `admin@foodrescue.local`
- Password: `Admin@12345`

Change these credentials before any deployment.

### Frontend

```powershell
cd "C:\Users\anush\.gemini\antigravity\scratch\foodrescue"
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
npm run build
```

## Testing

```powershell
cd "C:\Users\anush\.gemini\antigravity\scratch\foodrescue\backend"
.\.venv\Scripts\python.exe -m pytest -v
```

## API Areas

- `/auth` — registration, login, current user
- `/profiles` — NGO and volunteer profiles, admin NGO verification
- `/donations` — donation creation, history, safety status
- `/requests` — NGO food requests and allocation
- `/deliveries` — assignments, tracking, QR verification
- `/notifications` — recipient notifications and read status
- `/analytics/summary` — admin analytics
- `/analytics/demand-prediction` — honest insufficient-data or demonstration mode
- `/analytics/public-summary` — public aggregate totals

## Impact Calculation

Estimated wastage prevented is the quantity of donations whose status is `delivered`. It is an operational estimate, not a measured nutritional, water, or carbon impact.

## PostgreSQL Migration

The SQLAlchemy models should be migrated to PostgreSQL by changing `DATABASE_URL` and installing the appropriate PostgreSQL driver. No application route currently stores secrets or credentials in frontend source.

## Browser Demo Data

Run:

```powershell
cd "C:\Users\anush\.gemini\antigravity\scratch\foodrescue\backend"
.\.venv\Scripts\python.exe seed_demo.py
```

The script is idempotent and creates a donor, verified NGO, volunteer, donation, food request, allocation, and QR delivery assignment.

Development password for every demo account: `Demo@12345`

- Admin: `admin@foodrescue.local`
- Donor: `donor@foodrescue.demo`
- NGO: `ngo@foodrescue.demo`
- Volunteer: `volunteer@foodrescue.demo`

These credentials are for local demonstration only and must be changed before deployment.
