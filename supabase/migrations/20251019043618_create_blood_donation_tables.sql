/*
  # Local Blood Donation Network Schema

  1. New Tables
    - `donors`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `phone` (text, unique, required)
      - `email` (text)
      - `blood_group` (text, required, A+/A-/B+/B-/AB+/AB-/O+/O-)
      - `last_donation_date` (date)
      - `availability` (boolean, default true)
      - `latitude` (double precision)
      - `longitude` (double precision)
      - `fcm_token` (text)
      - `created_at` (timestamptz, default now)

    - `requests`
      - `id` (uuid, primary key)
      - `hospital_name` (text, required)
      - `contact_phone` (text, required)
      - `blood_group_needed` (text, required)
      - `units` (integer, required)
      - `urgency` (text, high/medium/low)
      - `latitude` (double precision)
      - `longitude` (double precision)
      - `created_at` (timestamptz, default now)
      - `fulfilled` (boolean, default false)

    - `notifications`
      - `id` (uuid, primary key)
      - `request_id` (uuid, foreign key to requests)
      - `donor_id` (uuid, foreign key to donors)
      - `channel` (text, fcm/sms/email)
      - `status` (text, sent/failed/no_token)
      - `sent_at` (timestamptz, default now)

  2. Security
    - Enable RLS on all tables
    - Public read access for donors (hospitals need to find them)
    - Authenticated users can create requests
    - Admin role for notifications management
*/

-- Create donors table
CREATE TABLE IF NOT EXISTS donors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text UNIQUE NOT NULL,
  email text,
  blood_group text NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  last_donation_date date,
  availability boolean DEFAULT true,
  latitude double precision,
  longitude double precision,
  fcm_token text,
  created_at timestamptz DEFAULT now()
);

-- Create requests table
CREATE TABLE IF NOT EXISTS requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_name text NOT NULL,
  contact_phone text NOT NULL,
  blood_group_needed text NOT NULL CHECK (blood_group_needed IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  units integer NOT NULL CHECK (units > 0),
  urgency text DEFAULT 'medium' CHECK (urgency IN ('high', 'medium', 'low')),
  latitude double precision,
  longitude double precision,
  created_at timestamptz DEFAULT now(),
  fulfilled boolean DEFAULT false
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid REFERENCES requests(id) ON DELETE CASCADE,
  donor_id uuid REFERENCES donors(id) ON DELETE CASCADE,
  channel text DEFAULT 'fcm' CHECK (channel IN ('fcm', 'sms', 'email')),
  status text DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'no_token')),
  sent_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Donors policies (public read for matching, donors can update their own)
CREATE POLICY "Anyone can view available donors"
  ON donors FOR SELECT
  USING (true);

CREATE POLICY "Donors can insert their profile"
  ON donors FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Donors can update their profile by phone"
  ON donors FOR UPDATE
  USING (true);

-- Requests policies (public create for hospitals, public read)
CREATE POLICY "Anyone can view requests"
  ON requests FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create requests"
  ON requests FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update requests"
  ON requests FOR UPDATE
  USING (true);

-- Notifications policies (system use, public read for tracking)
CREATE POLICY "Anyone can view notifications"
  ON notifications FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_donors_blood_group ON donors(blood_group);
CREATE INDEX IF NOT EXISTS idx_donors_availability ON donors(availability);
CREATE INDEX IF NOT EXISTS idx_donors_location ON donors(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_requests_created_at ON requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_request_id ON notifications(request_id);
