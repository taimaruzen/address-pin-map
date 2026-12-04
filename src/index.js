// /config.js と /api/route だけ Worker で処理して、APIキーを GitHub に置かないようにする
const okNum = (v, min, max) => typeof v === 'number' && isFinite(v) && v >= min && v <= max;
const okPt = p => p && okNum(p.lat, -90, 90) && okNum(p.lng, -180, 180);
const wp = p => ({ location: { latLng: { latitude: p.lat, longitude: p.lng } } });
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/config.js') {
      const key = env.MAPS_API_KEY || '';
      return new Response(`window.MAPS_API_KEY=${JSON.stringify(key)};`, {
        headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' },
      });
    }

    // 配達ルート：Google Routes API で、回る順番がいちばん早くなるように並べ替える
    if (url.pathname === '/api/route') {
      if (request.method !== 'POST') return json({ error: 'method' }, 405);
      if (!env.MAPS_API_KEY) return json({ error: 'nokey' }, 500);
      const body = await request.json().catch(() => null);
      const stops = body?.stops;
      if (!okPt(body?.origin) || !okPt(body?.destination) || !Array.isArray(stops) || stops.length > 25 || !stops.every(okPt)) {
        return json({ error: 'bad request' }, 400);
      }
      const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'X-Goog-Api-Key': env.MAPS_API_KEY,
          'X-Goog-FieldMask':
            'routes.optimizedIntermediateWaypointIndex,routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline,routes.legs.duration,routes.legs.distanceMeters',
          // APIキーにウェブサイト制限をかけても通るように、このサイトから来たことにする
          Referer: url.origin + '/',
        },
        body: JSON.stringify({
          origin: wp(body.origin),
          destination: wp(body.destination),
          intermediates: stops.map(wp),
          travelMode: 'DRIVE',
          routingPreference: 'TRAFFIC_AWARE',
          optimizeWaypointOrder: stops.length > 1,
          languageCode: 'ja',
          regionCode: 'JP',
        }),
      });
      const data = await res.json().catch(() => ({}));
      return json(data, res.status);
    }

    return env.ASSETS.fetch(request);
  },
};
