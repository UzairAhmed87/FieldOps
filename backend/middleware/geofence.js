const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
};

const verifyGeofence = (jobLocation) => {
  return (req, res, next) => {
    const { lat, lng } = req.body;
    
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Current coordinates are required for this action.' });
    }

    const jobCoords = jobLocation.coordinates; // [lng, lat]
    const distance = getDistance(lat, lng, jobCoords[1], jobCoords[0]);

    if (distance > 100) {
      return res.status(403).json({ 
        message: `Geofence check failed. You are ${Math.round(distance)}m away (Limit: 100m).` 
      });
    }

    next();
  };
};

module.exports = { verifyGeofence, getDistance };
