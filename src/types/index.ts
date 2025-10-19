export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type Urgency = 'high' | 'medium' | 'low';

export interface Donor {
  id: string;
  name: string;
  phone: string;
  email?: string;
  blood_group: BloodGroup;
  last_donation_date?: string;
  availability: boolean;
  latitude?: number;
  longitude?: number;
  fcm_token?: string;
  created_at: string;
  distance?: number;
}

export interface Request {
  id: string;
  hospital_name: string;
  contact_phone: string;
  blood_group_needed: BloodGroup;
  units: number;
  urgency: Urgency;
  latitude?: number;
  longitude?: number;
  created_at: string;
  fulfilled: boolean;
}

export interface Notification {
  id: string;
  request_id: string;
  donor_id: string;
  channel: string;
  status: string;
  sent_at: string;
  donors?: Donor;
}
