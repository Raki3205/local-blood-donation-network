import { useState } from 'react';
import { MapPin, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { BloodGroup, Urgency } from '../types';
import { getCurrentLocation } from '../lib/geolocation';
import { API_BASE } from '../lib/supabase';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function HospitalRequest() {
  const [formData, setFormData] = useState({
    hospital_name: '',
    contact_phone: '',
    blood_group_needed: '' as BloodGroup,
    units: 1,
    urgency: 'medium' as Urgency,
    latitude: 0,
    longitude: 0,
  });
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleLocationCapture = async () => {
    setLocationLoading(true);
    try {
      const coords = await getCurrentLocation();
      setFormData(prev => ({ ...prev, ...coords }));
      setMessage({ type: 'success', text: 'Location captured successfully' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to get location' });
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    setResult(null);

    try {
      const response = await fetch(`${API_BASE}/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        setMessage({
          type: 'success',
          text: `Request created! ${data.matching?.contacted || 0} donors notified.`
        });
        setFormData({
          hospital_name: '',
          contact_phone: '',
          blood_group_needed: '' as BloodGroup,
          units: 1,
          urgency: 'medium',
          latitude: 0,
          longitude: 0,
        });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to create request' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Hospital Blood Request</h2>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg flex items-start gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          )}
          <span className="text-sm">{message.text}</span>
        </div>
      )}

      {result && result.matching?.donors && (
        <div className="mb-4 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Matched Donors</h3>
          <div className="space-y-1 text-sm text-blue-800">
            {result.matching.donors.map((d: any, i: number) => (
              <div key={i} className="flex justify-between">
                <span>Donor {i + 1}</span>
                <span className="font-medium">{d.distance} km away</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hospital Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.hospital_name}
            onChange={(e) => setFormData({ ...formData, hospital_name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contact Phone <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            required
            value={formData.contact_phone}
            onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Blood Group Needed <span className="text-red-500">*</span>
          </label>
          <select
            required
            value={formData.blood_group_needed}
            onChange={(e) => setFormData({ ...formData, blood_group_needed: e.target.value as BloodGroup })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map(group => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Units <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            min="1"
            value={formData.units}
            onChange={(e) => setFormData({ ...formData, units: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
          <select
            value={formData.urgency}
            onChange={(e) => setFormData({ ...formData, urgency: e.target.value as Urgency })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High (Emergency)</option>
          </select>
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
          {loading ? 'Submitting...' : 'Create Request'}
        </button>
      </form>
    </div>
  );
}
