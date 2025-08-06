import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React Leaflet
const defaultIcon = new Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const photographerIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiM4YjVjZjYiLz4KPHN2ZyB4PSI4IiB5PSI4IiB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIzIDMuNSAyMC41IDFIMTlWMkg4VjFIMy41NEwxIDMuNVYyMUMxIDIxLjU1IDEuNDUgMjIgMiAyMkgyMkMyMi41NSAyMiAyMyAyMS41NSAyMyAyMVYzLjVaTTEyIDIwQzguMTMgMjAgNSAxNi44NyA1IDEzUzguMTMgNiAxMiA2UzE5IDkuMTMgMTkgMTNTMTUuODcgMjAgMTIgMjBaTTEyIDhDOS4yNCA4IDcgMTAuMjQgNyAxM1M5LjI0IDE4IDEyIDE4UzE3IDE1Ljc2IDE3IDEzUzE0Ljc2IDggMTIgOFoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo8L3N2Zz4K',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

interface LocationMapProps {
  center?: LatLngTuple;
  zoom?: number;
  photographers?: Array<{
    id: string;
    name: string;
    lat: number;
    lng: number;
    rating: number;
    specializations: string[];
    avatar?: string;
  }>;
  onLocationSelect?: (lat: number, lng: number) => void;
  showUserLocation?: boolean;
  height?: string;
}

function LocationTracker({ onLocationSelect }: { onLocationSelect?: (lat: number, lng: number) => void }) {
  const map = useMap();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          map.setView([latitude, longitude], 13);
          onLocationSelect?.(latitude, longitude);
        },
        (error) => {
          console.warn('Location access denied:', error);
        }
      );
    }
  }, [map, onLocationSelect]);

  return null;
}

export default function LocationMap({
  center = [40.7128, -74.0060], // Default to New York City
  zoom = 10,
  photographers = [],
  onLocationSelect,
  showUserLocation = true,
  height = '400px'
}: LocationMapProps) {
  const [userLocation, setUserLocation] = useState<LatLngTuple | null>(null);

  useEffect(() => {
    if (showUserLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: LatLngTuple = [position.coords.latitude, position.coords.longitude];
          setUserLocation(location);
        },
        (error) => {
          console.warn('Could not get user location:', error);
        }
      );
    }
  }, [showUserLocation]);

  return (
    <div className="relative">
      <div style={{ height, width: '100%' }} className="rounded-lg overflow-hidden">
        <MapContainer
          center={userLocation || center}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {showUserLocation && <LocationTracker onLocationSelect={onLocationSelect} />}
          
          {/* User location marker */}
          {userLocation && (
            <Marker position={userLocation} icon={defaultIcon}>
              <Popup>
                <div className="text-center">
                  <h3 className="font-semibold text-gray-800">Your Location</h3>
                  <p className="text-sm text-gray-600">Current position</p>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Photographer markers */}
          {photographers.map((photographer) => (
            <Marker
              key={photographer.id}
              position={[photographer.lat, photographer.lng]}
              icon={photographerIcon}
            >
              <Popup>
                <div className="text-center min-w-[200px]">
                  <div className="mb-2">
                    {photographer.avatar ? (
                      <img
                        src={photographer.avatar}
                        alt={photographer.name}
                        className="w-12 h-12 rounded-full mx-auto object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mx-auto">
                        <span className="text-white font-semibold text-lg">
                          {photographer.name.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1">{photographer.name}</h3>
                  <div className="flex items-center justify-center mb-2">
                    <span className="text-yellow-500">★</span>
                    <span className="text-sm text-gray-600 ml-1">{photographer.rating.toFixed(1)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mb-3">
                    {photographer.specializations.slice(0, 2).join(', ')}
                    {photographer.specializations.length > 2 && '...'}
                  </div>
                  <button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 rounded-full text-sm hover:from-blue-600 hover:to-purple-700 transition-colors">
                    View Profile
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      
      {/* Map controls */}
      <div className="absolute top-4 right-4 z-10 space-y-2">
        <button
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                (position) => {
                  const location: LatLngTuple = [position.coords.latitude, position.coords.longitude];
                  setUserLocation(location);
                },
                (error) => {
                  console.warn('Could not get user location:', error);
                }
              );
            }
          }}
          className="bg-white p-2 rounded-lg shadow-lg hover:bg-gray-50 transition-colors border border-gray-200"
          title="Get my location"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
      
      {/* Map legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white p-3 rounded-lg shadow-lg border border-gray-200">
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-blue-500 rounded-full mr-2"></div>
            <span className="text-gray-700">Your Location</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-purple-500 rounded-full mr-2"></div>
            <span className="text-gray-700">Available Photographers</span>
          </div>
        </div>
      </div>
    </div>
  );
}