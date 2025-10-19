import { useState } from 'react';
import { MapPin, Loader2, AlertCircle } from 'lucide-react';
import { BloodGroup } from '../types';
import { getCurrentLocation, requestFCMToken } from '../lib/geolocation';
import { API_BASE } from '../lib/supabase';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function DonorForm() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    blood_group: '' as BloodGroup,
    last_donation_date: '',
    availability: true,
    latitude: 0,
    longitude: 0,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [locationLoading, setLocationLoading] = useState(false);

  const handleLocationCapture = async () => {
    setLocationLoading(true);
    try {
      const coords = await getCurrentLocation();
      setFormData(prev => ({ ...prev, ...coords }));
      setMessage({ type: 'success', text: 'Location captured successfully' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to get location. Please enable location access.' });
    } finally {
      setLocationLoading(false);
    }
  };

  const checkDonationEligibility = (date: string): boolean => {
    if (!date) return true;
    const lastDonation = new Date(date);
    const daysSince = Math.floor((Date.now() - lastDonation.getTime()) / (1000 * 60 * 60 * 24));
    return daysSince >= 90;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!checkDonationEligibility(formData.last_donation_date)) {
      const confirm = window.confirm('You donated within the last 90 days. Continue anyway?');
      if (!confirm) return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const fcmToken = await requestFCMToken();

      const response = await fetch(`${API_BASE}/donors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, fcm_token: fcmToken }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Profile saved successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to save profile' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Donor Registration</h2>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg flex items-start gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <span className="text-sm">{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Blood Group <span className="text-red-500">*</span>
          </label>
          <select
            required
            value={formData.blood_group}
            onChange={(e) => setFormData({ ...formData, blood_group: e.target.value as BloodGroup })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map(group => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Last Donation Date</label>
          <input
            type="date"
            value={formData.last_donation_date}
            onChange={(e) => setFormData({ ...formData, last_donation_date: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.availability}
            onChange={(e) => setFormData({ ...formData, availability: e.target.checked })}
            className="w-4 h-4 text-red-600 rounded focus:ring-2 focus:ring-red-500"
          />
          <label className="text-sm text-gray-700">Available for donation</label>
        </div>

        <button
          type="button"
          onClick={handleLocationCapture}
          disabled={locationLoading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
        >
          {locationLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
          {formData.latitude ? 'Location Captured' : 'Capture Location'}
        </button>

        <button
          type="submit"
          disabled={loading || !formData.latitude}
          className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50 font-medium"
        >
          {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
