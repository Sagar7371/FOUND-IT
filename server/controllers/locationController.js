const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000;
let providerQueue = Promise.resolve();
let lastProviderRequestAt = 0;

async function nominatim(path) {
  const cached = cache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const request = async () => {
    const wait = Math.max(0, 1100 - (Date.now() - lastProviderRequestAt));
    if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    lastProviderRequestAt = Date.now();
    const response = await fetch(`https://nominatim.openstreetmap.org${path}`, {
      headers: {
        "Accept": "application/json",
        "Accept-Language": "en",
        "User-Agent": "FindIt-LostAndFound/1.0 (location search)"
      },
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

export async function searchLocations(req, res, next) {
  try {
    const q = String(req.query.q || "").trim();
    if (q.length < 3) return res.json({ success: true, suggestions: [] });
    if (q.length > 120) return res.status(400).json({ success: false, message: "Location search is too long." });
    const results = await nominatim(`/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`);
    const suggestions = results.map(place => ({
      label: place.display_name,
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      address: place.display_name,
      city: place.address?.city || place.address?.town || place.address?.village || place.address?.municipality || "",
      state: place.address?.state || "",
      country: place.address?.country || "",
      landmark: ""
    })).filter(place => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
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
    const results = await nominatim(`/reverse?format=jsonv2&addressdetails=1&lat=${lat}&lon=${lng}`);
    res.json({ success: true, location: {
      label: results.display_name || `${lat}, ${lng}`,
      latitude: lat,
      longitude: lng,
      address: results.display_name || "",
      city: results.address?.city || results.address?.town || results.address?.village || results.address?.municipality || "",
      state: results.address?.state || "",
      country: results.address?.country || "",
      landmark: ""
    }});
  } catch (error) { next(error); }
}
