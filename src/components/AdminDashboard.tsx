import { useState, useEffect } from 'react';
import { Activity, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Request, Notification } from '../types';
import { API_BASE, supabase } from '../lib/supabase';

export default function AdminDashboard() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const response = await fetch(`${API_BASE}/requests`);
      const data = await response.json();
      setRequests(data);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRequestDetails = async (requestId: string) => {
    try {
      const response = await fetch(`${API_BASE}/requests/${requestId}`);
      const data = await response.json();
      setSelectedRequest(data.request);
      setNotifications(data.notifications || []);
    } catch (error) {
      console.error('Failed to load request details:', error);
    }
  };

  const markFulfilled = async (requestId: string) => {
    try {
      await supabase
        .from('requests')
        .update({ fulfilled: true })
        .eq('id', requestId);
      loadRequests();
      if (selectedRequest?.id === requestId) {
        setSelectedRequest({ ...selectedRequest, fulfilled: true });
      }
    } catch (error) {
      console.error('Failed to mark fulfilled:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Activity className="w-8 h-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Admin Dashboard</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Blood Requests</h2>
          <div className="space-y-3">
            {requests.map(request => (
              <div
                key={request.id}
                onClick={() => loadRequestDetails(request.id)}
                className="p-4 bg-white rounded-lg border border-gray-200 hover:border-red-300 cursor-pointer transition"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-800">{request.hospital_name}</h3>
                  {request.fulfilled ? (
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      Fulfilled
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-orange-600">
                      <Clock className="w-4 h-4" />
                      Pending
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><span className="font-medium">Blood Group:</span> {request.blood_group_needed}</p>
                  <p><span className="font-medium">Units:</span> {request.units}</p>
                  <p><span className="font-medium">Urgency:</span> <span className={
                    request.urgency === 'high' ? 'text-red-600 font-semibold' :
                    request.urgency === 'medium' ? 'text-orange-600' : 'text-gray-600'
                  }>{request.urgency}</span></p>
                  <p className="text-xs text-gray-500">
                    {new Date(request.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          {selectedRequest ? (
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Request Details</h2>
              <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                <h3 className="font-semibold text-lg mb-2">{selectedRequest.hospital_name}</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><span className="font-medium">Contact:</span> {selectedRequest.contact_phone}</p>
                  <p><span className="font-medium">Blood Group:</span> {selectedRequest.blood_group_needed}</p>
                  <p><span className="font-medium">Units:</span> {selectedRequest.units}</p>
                  <p><span className="font-medium">Urgency:</span> {selectedRequest.urgency}</p>
                </div>
                {!selectedRequest.fulfilled && (
                  <button
                    onClick={() => markFulfilled(selectedRequest.id)}
                    className="mt-4 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Mark as Fulfilled
                  </button>
                )}
              </div>

              <h3 className="text-lg font-semibold mb-3 text-gray-700">
                Notifications Sent ({notifications.length})
              </h3>
              <div className="space-y-2">
                {notifications.map(notification => (
                  <div key={notification.id} className="p-3 bg-gray-50 rounded-lg text-sm">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-gray-700">
                        {notification.donors?.name || 'Donor'}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        notification.status === 'sent' ? 'bg-green-100 text-green-700' :
                        notification.status === 'failed' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {notification.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {notification.donors?.phone} · {notification.channel}
                    </p>
                    {notification.donors?.distance && (
                      <p className="text-xs text-gray-600 mt-1">
                        Distance: {notification.donors.distance.toFixed(1)} km
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 mx-auto mb-2" />
                <p>Select a request to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
