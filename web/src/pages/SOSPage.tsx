import { useState } from 'react';
import { AlertCircle, MapPin, Phone } from 'lucide-react';
import { incidentAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const SOSPage = () => {
  const navigate = useNavigate();
  const [isActivating, setIsActivating] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [description, setDescription] = useState('');

  const getLocation = () => {
    return new Promise<{ lat: number; lng: number }>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          reject(error);
        }
      );
    });
  };

  const activateSOS = async () => {
    if (!window.confirm('Are you sure you want to activate SOS? This will notify your trusted contacts and authorities.')) {
      return;
    }

    setIsActivating(true);

    try {
      const currentLocation = await getLocation();
      setLocation(currentLocation);

      await incidentAPI.createSOS({
        location: currentLocation,
        description: description || 'Emergency SOS activated',
        type: 'sos'
      });

      toast.success('SOS Alert sent! Help is on the way.');
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to send SOS alert');
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Emergency SOS</h1>
        <p className="text-gray-600 mt-2">Activate emergency alert to notify trusted contacts and authorities</p>
      </div>

      <div className="card bg-gradient-to-br from-danger-50 to-danger-100 border-danger-200">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-danger-500 rounded-full mb-4">
            <AlertCircle className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Press to Activate SOS</h2>
          <p className="text-gray-700">
            This will immediately send your location and alert to:
          </p>
        </div>

        <div className="space-y-3 mb-8">
          <div className="flex items-center space-x-3 text-gray-700">
            <Phone className="h-5 w-5" />
            <span>Your trusted emergency contacts</span>
          </div>
          <div className="flex items-center space-x-3 text-gray-700">
            <MapPin className="h-5 w-5" />
            <span>Live location tracking enabled</span>
          </div>
          <div className="flex items-center space-x-3 text-gray-700">
            <AlertCircle className="h-5 w-5" />
            <span>Nearby CitySafe users notified</span>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Information (Optional)
          </label>
          <textarea
            className="input"
            rows={3}
            placeholder="Describe the emergency..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button
          onClick={activateSOS}
          disabled={isActivating}
          className="w-full bg-danger-600 text-white py-4 rounded-lg text-xl font-bold hover:bg-danger-700 disabled:opacity-50 transition-all transform active:scale-95"
        >
          {isActivating ? 'ACTIVATING SOS...' : 'ACTIVATE SOS ALERT'}
        </button>

        <p className="text-center text-sm text-gray-600 mt-4">
          Hold and press the button to activate emergency alert
        </p>
      </div>

      <div className="mt-6 card">
        <h3 className="font-semibold text-gray-900 mb-3">Emergency Numbers</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Emergency Services</span>
            <a href="tel:911" className="text-primary-600 font-semibold">911</a>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Police Non-Emergency</span>
            <a href="tel:311" className="text-primary-600 font-semibold">311</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SOSPage;
