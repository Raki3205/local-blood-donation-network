import { useState } from 'react';
import { Droplet, Heart, Building2, Shield } from 'lucide-react';
import DonorForm from './components/DonorForm';
import HospitalRequest from './components/HospitalRequest';
import AdminDashboard from './components/AdminDashboard';

type View = 'landing' | 'donor' | 'hospital' | 'admin';

function App() {
  const [view, setView] = useState<View>('landing');

  if (view === 'donor') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50">
        <nav className="bg-white shadow-sm border-b border-red-100">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Droplet className="w-6 h-6 text-red-600" />
              <span className="font-bold text-gray-800">Blood Network</span>
            </div>
            <button
              onClick={() => setView('landing')}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Back
            </button>
          </div>
        </nav>
        <DonorForm />
      </div>
    );
  }

  if (view === 'hospital') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50">
        <nav className="bg-white shadow-sm border-b border-red-100">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Droplet className="w-6 h-6 text-red-600" />
              <span className="font-bold text-gray-800">Blood Network</span>
            </div>
            <button
              onClick={() => setView('landing')}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Back
            </button>
          </div>
        </nav>
        <HospitalRequest />
      </div>
    );
  }

  if (view === 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Droplet className="w-6 h-6 text-red-600" />
              <span className="font-bold text-gray-800">Blood Network</span>
            </div>
            <button
              onClick={() => setView('landing')}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Back
            </button>
          </div>
        </nav>
        <AdminDashboard />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-red-500 to-pink-500 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Droplet className="w-16 h-16 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
          Local Blood Network
        </h1>
        <p className="text-red-100 text-lg max-w-md mx-auto">
          Connecting donors with hospitals in real-time to save lives
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 max-w-4xl w-full">
        <button
          onClick={() => setView('donor')}
          className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 text-left group"
        >
          <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-200 transition">
            <Heart className="w-7 h-7 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">I'm a Donor</h2>
          <p className="text-gray-600 text-sm">
            Register and help save lives by donating blood when needed
          </p>
        </button>

        <button
          onClick={() => setView('hospital')}
          className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 text-left group"
        >
          <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-200 transition">
            <Building2 className="w-7 h-7 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Hospital</h2>
          <p className="text-gray-600 text-sm">
            Request blood and instantly connect with nearby donors
          </p>
        </button>

        <button
          onClick={() => setView('admin')}
          className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 text-left group"
        >
          <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-gray-200 transition">
            <Shield className="w-7 h-7 text-gray-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Admin</h2>
          <p className="text-gray-600 text-sm">
            Monitor requests, track notifications, and manage the network
          </p>
        </button>
      </div>

      <div className="mt-12 text-center text-white text-sm opacity-90">
        <p>Emergency? Call your local blood bank directly</p>
      </div>
    </div>
  );
}

export default App;
