-- ==============================================================================
-- FOODRESCUE POSTGRESQL & SUPABASE DATABASE SCHEMA
-- Design and Development of an Intelligent Algorithmic Framework for Optimized
-- Food Donation Matching, Fair Allocation, and Route Planning
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Linked with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('donor', 'receiver', 'delivery', 'admin')),
    organization_id UUID,
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. ORGANIZATIONS TABLE
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    org_type TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('donor', 'receiver', 'delivery')),
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    landmark TEXT,
    city TEXT DEFAULT 'Chennai' NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE NOT NULL,
    registration_number TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    beneficiaries_count INTEGER DEFAULT 0,
    storage_capacity INTEGER DEFAULT 0, -- in meals or kg
    available_storage_types TEXT[] DEFAULT ARRAY['ambient']::TEXT[],
    prior_allocations_count INTEGER DEFAULT 0,
    rating DOUBLE PRECISION DEFAULT 5.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. DONATIONS TABLE
CREATE TABLE IF NOT EXISTS public.donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
    food_name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('cooked_meals', 'bread_bakery', 'packaged_food', 'raw_produce', 'dairy_beverages')),
    description TEXT NOT NULL,
    image_url TEXT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    remaining_quantity INTEGER NOT NULL CHECK (remaining_quantity >= 0),
    unit TEXT NOT NULL CHECK (unit IN ('meals', 'packets', 'kg')),
    dietary_type TEXT NOT NULL CHECK (dietary_type IN ('vegetarian', 'non_vegetarian', 'vegan')),
    preparation_time TIMESTAMP WITH TIME ZONE NOT NULL,
    available_from_time TIMESTAMP WITH TIME ZONE NOT NULL,
    safe_consumption_deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    storage_requirement TEXT NOT NULL CHECK (storage_requirement IN ('ambient', 'refrigerated', 'warm_insulated', 'frozen')),
    storage_temperature TEXT,
    pickup_address TEXT NOT NULL,
    pickup_latitude DOUBLE PRECISION NOT NULL,
    pickup_longitude DOUBLE PRECISION NOT NULL,
    contact_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Matching', 'Reserved', 'Assigned', 'Ready for Pickup', 'Collected', 'Delivered', 'Expired', 'Cancelled')),
    safety_verified BOOLEAN DEFAULT FALSE NOT NULL,
    safety_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT chk_deadline_after_prep CHECK (safe_consumption_deadline > preparation_time)
);

-- 4. FOOD_REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.food_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    receiver_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
    beneficiary_count INTEGER NOT NULL CHECK (beneficiary_count > 0),
    food_category TEXT NOT NULL CHECK (food_category IN ('cooked_meals', 'bread_bakery', 'packaged_food', 'raw_produce', 'dairy_beverages')),
    dietary_requirement TEXT CHECK (dietary_requirement IN ('vegetarian', 'non_vegetarian', 'vegan')),
    required_quantity INTEGER NOT NULL CHECK (required_quantity > 0),
    allocated_quantity INTEGER DEFAULT 0 NOT NULL CHECK (allocated_quantity >= 0),
    unit TEXT NOT NULL CHECK (unit IN ('meals', 'packets', 'kg')),
    urgency_level TEXT NOT NULL CHECK (urgency_level IN ('Critical', 'High', 'Medium', 'Normal')),
    preferred_delivery_time TIMESTAMP WITH TIME ZONE NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_latitude DOUBLE PRECISION NOT NULL,
    delivery_longitude DOUBLE PRECISION NOT NULL,
    storage_capacity INTEGER NOT NULL DEFAULT 100,
    storage_condition_available TEXT[] NOT NULL DEFAULT ARRAY['ambient']::TEXT[],
    special_instructions TEXT,
    contact_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Partially Matched', 'Fulfilled', 'Cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. DONOR_RECEIVER_MATCHES TABLE
CREATE TABLE IF NOT EXISTS public.donor_receiver_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donation_id UUID REFERENCES public.donations(id) ON DELETE CASCADE NOT NULL,
    request_id UUID REFERENCES public.food_requests(id) ON DELETE CASCADE NOT NULL,
    donor_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
    receiver_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
    allocated_quantity INTEGER NOT NULL CHECK (allocated_quantity > 0),
    unit TEXT NOT NULL,
    urgency_score DOUBLE PRECISION NOT NULL,
    compatibility_score DOUBLE PRECISION NOT NULL,
    fairness_score DOUBLE PRECISION NOT NULL,
    distance_km DOUBLE PRECISION NOT NULL,
    status TEXT NOT NULL DEFAULT 'Proposed' CHECK (status IN ('Proposed', 'Accepted', 'Pickup Assigned', 'In Transit', 'Completed', 'Rejected')),
    explanation_json JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. ALLOCATIONS TABLE
CREATE TABLE IF NOT EXISTS public.allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES public.donor_receiver_matches(id) ON DELETE CASCADE NOT NULL,
    donation_id UUID REFERENCES public.donations(id) ON DELETE CASCADE NOT NULL,
    receiver_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
    quantity_allocated INTEGER NOT NULL,
    algorithm_used TEXT NOT NULL CHECK (algorithm_used IN ('Capacity-Aware Bipartite', '0/1 Knapsack', 'Emergency Greedy')),
    confirmed_by_donor BOOLEAN DEFAULT FALSE NOT NULL,
    confirmed_by_receiver BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. DELIVERY_PARTNERS TABLE
CREATE TABLE IF NOT EXISTS public.delivery_partners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('Motorbike', 'Three Wheeler Auto', 'Mini Truck', 'Refrigerated Van')),
    vehicle_capacity_kg INTEGER NOT NULL,
    current_status TEXT NOT NULL DEFAULT 'Available' CHECK (current_status IN ('Available', 'Busy', 'Offline')),
    current_latitude DOUBLE PRECISION,
    current_longitude DOUBLE PRECISION,
    rating DOUBLE PRECISION DEFAULT 4.9,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. DELIVERIES TABLE
CREATE TABLE IF NOT EXISTS public.deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES public.donor_receiver_matches(id) ON DELETE CASCADE NOT NULL,
    partner_id UUID REFERENCES public.delivery_partners(id),
    status TEXT NOT NULL DEFAULT 'Assigned' CHECK (status IN ('Assigned', 'En Route to Pickup', 'Collected', 'In Transit', 'Delivered')),
    pickup_address TEXT NOT NULL,
    pickup_latitude DOUBLE PRECISION NOT NULL,
    pickup_longitude DOUBLE PRECISION NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_latitude DOUBLE PRECISION NOT NULL,
    delivery_longitude DOUBLE PRECISION NOT NULL,
    shortest_path_distance_km DOUBLE PRECISION NOT NULL,
    estimated_duration_minutes INTEGER NOT NULL,
    route_waypoints_json JSONB,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    collected_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE
);

-- 9. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_role TEXT DEFAULT 'all',
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('info', 'success', 'warning', 'emergency')),
    read BOOLEAN DEFAULT FALSE NOT NULL,
    action_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. ADMIN_VERIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.admin_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
    admin_id UUID REFERENCES public.profiles(id) NOT NULL,
    verification_type TEXT NOT NULL CHECK (verification_type IN ('FSSAI License', 'NGO Darpan', 'Physical Inspection', 'Trust Deed')),
    decision TEXT NOT NULL CHECK (decision IN ('Approved', 'Rejected', 'Requested Info')),
    review_notes TEXT,
    reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. DONATION_HISTORY TABLE
CREATE TABLE IF NOT EXISTS public.donation_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donation_id UUID REFERENCES public.donations(id) ON DELETE SET NULL,
    donor_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    receiver_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    food_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit TEXT NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('Created', 'Matched', 'Picked Up', 'Delivered', 'Expired', 'Cancelled')),
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. ALGORITHM_EXECUTION_LOGS TABLE
CREATE TABLE IF NOT EXISTS public.algorithm_execution_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    algorithm_name TEXT NOT NULL CHECK (algorithm_name IN ('Greedy Urgency', 'Hopcroft-Karp', 'Capacity Bipartite', '0/1 Knapsack', 'Dijkstra Routing', 'Emergency Dispatch')),
    execution_time_ms DOUBLE PRECISION NOT NULL,
    input_size INTEGER NOT NULL,
    output_count INTEGER NOT NULL,
    optimality_score DOUBLE PRECISION,
    details JSONB,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_donations_status_deadline ON public.donations(status, safe_consumption_deadline);
CREATE INDEX IF NOT EXISTS idx_donations_category ON public.donations(category);
CREATE INDEX IF NOT EXISTS idx_requests_status_urgency ON public.food_requests(status, urgency_level);
CREATE INDEX IF NOT EXISTS idx_matches_status ON public.donor_receiver_matches(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON public.deliveries(status);
CREATE INDEX IF NOT EXISTS idx_organizations_role_verified ON public.organizations(role, is_verified);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donor_receiver_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

-- 1. Profiles policy: users read/write their own profile
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Organizations policy: public read for verified, write for authenticated owner
CREATE POLICY "Anyone can view verified organizations" ON public.organizations FOR SELECT USING (is_verified = TRUE);
CREATE POLICY "Admins full access to organizations" ON public.organizations FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 3. Donations policy: donors manage own donations, public view available
CREATE POLICY "Anyone can view available donations" ON public.donations FOR SELECT USING (status = 'Available' AND safety_verified = TRUE);
CREATE POLICY "Donors manage own donations" ON public.donations FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND organization_id = donor_id)
);

-- 4. Food requests policy: receivers manage own requests
CREATE POLICY "Receivers manage own requests" ON public.food_requests FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND organization_id = receiver_id)
);

-- 5. Deliveries policy: delivery partners access their assigned deliveries
CREATE POLICY "Delivery partners view assigned" ON public.deliveries FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.delivery_partners dp WHERE dp.profile_id = auth.uid() AND dp.id = partner_id)
);
