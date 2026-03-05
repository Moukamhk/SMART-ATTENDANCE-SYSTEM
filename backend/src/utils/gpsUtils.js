/**
 * GPS Utility Module for CHITECHMA Smart Attendance System
 * Provides Haversine distance calculation and GPS validation
 */

const EARTH_RADIUS_METERS = 6371000;

/**
 * Calculates the distance in meters between two GPS coordinates
 * using the Haversine formula. Accurate to within 1 meter.
 *
 * @param {number} lat1 - Latitude of point 1 (degrees)
 * @param {number} lon1 - Longitude of point 1 (degrees)
 * @param {number} lat2 - Latitude of point 2 (degrees)
 * @param {number} lon2 - Longitude of point 2 (degrees)
 * @returns {number} Distance in meters
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c * 100) / 100;
}

/**
 * Returns true if the student is within radiusMeters of the classroom.
 *
 * @param {number} studentLat - Student's current latitude
 * @param {number} studentLng - Student's current longitude
 * @param {number} classLat - Classroom latitude
 * @param {number} classLng - Classroom longitude
 * @param {number} [radiusMeters=50] - Maximum allowed distance in meters
 * @returns {{ within: boolean, distance: number }}
 */
function isWithinRadius(studentLat, studentLng, classLat, classLng, radiusMeters = 50) {
  const distance = haversineDistance(studentLat, studentLng, classLat, classLng);
  return { within: distance <= radiusMeters, distance };
}

/**
 * Validates that GPS coordinates are real-world values.
 *
 * @param {number} lat - Latitude to validate
 * @param {number} lng - Longitude to validate
 * @returns {boolean} True if valid
 */
function validateGPSCoordinates(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (isNaN(lat) || isNaN(lng)) return false;
  if (lat < -90 || lat > 90) return false;
  if (lng < -180 || lng > 180) return false;
  return true;
}

module.exports = { haversineDistance, isWithinRadius, validateGPSCoordinates };

/*
 * TEST CASES — CHITECHMA UNIVERSITY coordinates: 4.15370, 9.23990
 *
 * const BASE_LAT = 4.15370;
 * const BASE_LNG = 9.23990;
 *
 * // Point ~40m away
 * console.log(haversineDistance(BASE_LAT, BASE_LNG, 4.15406, 9.23990));
 * // Expected: ~40m → isWithinRadius = true (within 50m)
 *
 * // Point ~60m away
 * console.log(haversineDistance(BASE_LAT, BASE_LNG, 4.15424, 9.23990));
 * // Expected: ~60m → isWithinRadius = false (outside 50m)
 *
 * // Point ~200m away
 * console.log(haversineDistance(BASE_LAT, BASE_LNG, 4.15550, 9.23990));
 * // Expected: ~200m → isWithinRadius = false
 *
 * console.log(validateGPSCoordinates(4.15370, 9.23990));  // true
 * console.log(validateGPSCoordinates(91, 0));             // false (lat > 90)
 * console.log(validateGPSCoordinates(0, 181));            // false (lng > 180)
 */
