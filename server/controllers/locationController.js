const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000;
let providerQueue = Promise.resolve();
let lastProviderRequestAt = 0;

async function photon(path) {
  const cached = cache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const request = async () => {
    const wait = Math.max(0, 600 - (Date.now() - lastProviderRequestAt));
    if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    lastProviderRequestAt = Date.now();
    const response = await fetch(`https://photon.komoot.io${path}`, {
      headers: { "Accept": "application/json", "User-Agent": "FindIt-LostAndFound/1.0" },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error(`Location provider returned ${response.status}`);
    return response.json();
  };
  const pending = providerQueue.then(request, request);
  providerQueue = pending.catch(() => {});
  const value = await pending;
  cache.set(path, { value, expiresAt: Date.now() + CACHE_TTL });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return value;
}

function normalizeFeature(feature) {
  const properties = feature.properties || {};
  const coordinates = feature.geometry?.coordinates || [];
  const latitude = Number(coordinates[1]);
  const longitude = Number(coordinates[0]);
  const parts = [
    properties.name,
    properties.street,
    properties.housenumber,
    properties.city || properties.district || properties.locality,
    properties.state,
    properties.country
  ].filter(Boolean);
  const label = [...new Set(parts)].join(", ");
  return {
    label: label || properties.name || "Selected location",
    latitude,
    longitude,
    address: label,
    city: properties.city || properties.district || properties.locality || "",
    state: properties.state || "",
    country: properties.country || "",
    landmark: properties.name || ""
  };
}

export async function searchLocations(req, res, next) {
  try {
    const q = String(req.query.q || "").trim();
    if (q.length < 3) return res.json({ success: true, suggestions: [] });
    if (q.length > 120) return res.status(400).json({ success: false, message: "Location search is too long." });
    const results = await photon(`/api/?q=${encodeURIComponent(q)}&limit=6&lang=en`);
    const suggestions = (results.features || []).map(normalizeFeature)
      .filter(place => Number.isFinite(place.latitude) && Number.isFinite(place.longitude) && place.label);
    res.json({ success: true, suggestions });
  } catch (error) { next(error); }
}

export async function reverseLocation(req, res, next) {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({ success: false, message: "Valid latitude and longitude are required." });
    }
    const results = await photon(`/reverse?lat=${lat}&lon=${lng}&lang=en`);
    const feature = results.features?.[0];
    if (!feature) return res.status(404).json({ success: false, message: "Could not identify this location. Please search manually." });
    res.json({ success: true, location: normalizeFeature(feature) });
  } catch (error) { next(error); }
}
