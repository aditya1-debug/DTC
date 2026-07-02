// LiveTracking.jsx
import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import busIconImage from '../assets/bus-icon.png';
import '../pages/livetracking.css';
import GTFSDataLoader from '../components/GTFSDataLoader';

const busIcon = new L.Icon({
  iconUrl: busIconImage,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30]
});

const AnimatedMarkers = ({ busData, staticData, highlightedBuses }) => {
  const markerRefs = useRef({});

  useEffect(() => {
    busData.forEach((bus) => {
      const marker = markerRefs.current[bus.busId];
      if (marker) {
        marker.setLatLng(L.latLng(bus.lat, bus.lon));
      }
    });
  }, [busData]);

  const { routes, trips, tripStops, stops } = staticData || {};

  return (
    <>
      {busData.map((bus) => {
        const isHighlighted = highlightedBuses.includes(bus.busId);

        const route = routes?.[bus.routeId];
        const trip = trips?.[bus.tripId];
        const stopsForTrip = tripStops?.[bus.tripId] || [];

        const originStopId = stopsForTrip[0]?.stop_id;
        const destinationStopId = stopsForTrip[stopsForTrip.length - 1]?.stop_id;

        const originStop = originStopId ? stops?.[originStopId] : null;
        const destinationStop = destinationStopId ? stops?.[destinationStopId] : null;

        return (
          <Marker
            key={bus.busId}
            position={[bus.lat, bus.lon]}
            icon={busIcon}
            ref={(ref) => { if (ref) markerRefs.current[bus.busId] = ref; }}
            opacity={highlightedBuses.length > 0 ? (isHighlighted ? 1 : 0.3) : 1}
          >
            <Popup>
              <div>
                <strong>Bus ID:</strong> {bus.busId}<br />
                <strong>Route:</strong> {route?.route_long_name || `Route ${bus.routeId}`}<br />
                <strong>Trip:</strong> {trip?.trip_headsign || 'Trip Info Not Available'}<br />
                <strong>From:</strong> {originStop?.stop_name || 'Origin Unknown'}<br />
                <strong>To:</strong> {destinationStop?.stop_name || 'Destination Unknown'}<br />
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};



const Routes = () => {
  const [busData, setBusData] = useState([]);
  const [staticData, setStaticData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [highlightedBuses, setHighlightedBuses] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  const fetchBusData = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/api/proxy/vehicle-positions', {
        responseType: 'arraybuffer',
        params: { key: 'BSGPHj6NpYOMwTJKLKIqyTlgOS2kPKuc' },
      });

      const feed = await import('gtfs-realtime-bindings').then(module =>
        module.transit_realtime.FeedMessage.decode(new Uint8Array(response.data))
      );

      const updatedBusData = [];

      feed.entity.forEach((entity) => {
        if (entity.vehicle && entity.vehicle.position) {
          updatedBusData.push({
            busId: entity.id,
            routeId: entity.vehicle.trip?.routeId || 'unknown',
            tripId: entity.vehicle.trip?.tripId || 'unknown',
            lat: entity.vehicle.position.latitude,
            lon: entity.vehicle.position.longitude
          });
        }
      });

      setBusData(updatedBusData);
      setError(null);
    } catch (err) {
      console.error('Error fetching bus data:', err);
      setError('Failed to load bus data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!staticData) return;
    const matchedBuses = busData.filter(bus => {
      const trip = staticData.trips?.[bus.tripId];
      return trip?.trip_headsign?.toLowerCase().includes(searchText.toLowerCase());
    }).map(bus => bus.busId);

    setHighlightedBuses(matchedBuses);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchText(value);
    if (value.length > 1 && staticData) {
      const tripHeadsigns = Object.values(staticData.trips || {}).map(trip => trip.trip_headsign);
      const filtered = tripHeadsigns.filter(headsign => headsign?.toLowerCase().includes(value.toLowerCase()));
      setSuggestions([...new Set(filtered)].slice(0, 5));
    } else {
      setSuggestions([]);
    }
  };

  useEffect(() => {
    fetchBusData();
    const interval = setInterval(fetchBusData, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="routes-container">
      {!staticData && <GTFSDataLoader onLoaded={setStaticData} />}

      <input
        className="search-bar"
        placeholder="Search a trip like 'New Delhi to Connaught Place'..."
        value={searchText}
        onChange={handleInputChange}
        list="trip-suggestions"
      />
      <button onClick={handleSearch}>Search</button>
      <datalist id="trip-suggestions">
        {suggestions.map((sug, index) => <option key={index} value={sug} />)}
      </datalist>

      {loading && <div className="loading">Loading bus data...</div>}
      {error && (
        <div className="error-popup">
          {error} <button onClick={fetchBusData}>Retry</button>
        </div>
      )}

      <div className="map-wrapper">
        <MapContainer center={[28.6139, 77.2090]} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {staticData && (
            <AnimatedMarkers
              busData={busData}
              staticData={staticData}
              highlightedBuses={highlightedBuses}
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
};

export default Routes;
