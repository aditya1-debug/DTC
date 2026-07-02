// components/GTFSDataLoader.jsx
import Papa from 'papaparse';
import { useEffect, useState } from 'react';

const GTFSDataLoader = ({ onLoaded }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGTFSFiles = async () => {
      const parseCSV = (url) =>
        new Promise((resolve) =>
          Papa.parse(url, {
            header: true,
            download: true,
            complete: (results) => resolve(results.data),
          })
        );

      const [routes, trips, stopTimes, stops] = await Promise.all([
        parseCSV('/GTFS/routes.txt'),
        parseCSV('/GTFS/trips.txt'),
        parseCSV('/GTFS/stop_times.txt'),
        parseCSV('/GTFS/stops.txt'),
      ]);

      const routeMap = {};
      routes.forEach((r) => (routeMap[r.route_id] = r));

      const tripMap = {};
      trips.forEach((t) => (tripMap[t.trip_id] = t));

      const stopMap = {};
      stops.forEach((s) => (stopMap[s.stop_id] = s));

      const tripStopMap = {};
      stopTimes.forEach((s) => {
        if (!tripStopMap[s.trip_id]) tripStopMap[s.trip_id] = [];
        tripStopMap[s.trip_id].push(s);
      });

      // Sort stops by sequence
      Object.values(tripStopMap).forEach((arr) =>
        arr.sort((a, b) => parseInt(a.stop_sequence) - parseInt(b.stop_sequence))
      );

      onLoaded({
        routes: routeMap,
        trips: tripMap,
        stops: stopMap,
        tripStops: tripStopMap,
      });

      setLoading(false);
    };

    loadGTFSFiles();
  }, [onLoaded]);

  return loading ? <div>Loading GTFS data...</div> : null;
};

export default GTFSDataLoader;
