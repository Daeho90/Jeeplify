// SIMULATION: 5 fake jeepneys on every route. Nothing is saved to the database.
// Everyone: set SIM_MODE=1 in Render. Only one visitor: open commuter.php?sim=1
// Optional: &n=10 (jeeps per route), &speed=5 (5x faster).
(() => {
  const q = new URLSearchParams(location.search);
  const PER_ROUTE = Math.min(+q.get('n') || 5, 20);
  const SPEED = (+q.get('speed') || 1) * 5;          // metres per second (5 = 18 km/h)
  const realFetch = window.fetch.bind(window);
  let fleetRoutes = null;

  const dist = (a, b) => Math.hypot((b[1] - a[1]) * 111320 * Math.cos(a[0] * Math.PI / 180), (b[0] - a[0]) * 111320);
  const bearing = (a, b) => (Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI + 360) % 360;

  async function loadFleet() {
    if (fleetRoutes) return fleetRoutes;
    const body = await (await realFetch('api.php?action=routes', { cache: 'no-store' })).json();
    if (!body.ok) throw new Error('routes failed');
    fleetRoutes = body.routes.map((r, ri) => {
      const pts = r.waypoints || [], cum = [0];         // [lat, lng] points and metres travelled
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
      return { r, ri, pts, cum, len: cum[cum.length - 1] || 0 };
    });
    return fleetRoutes;
  }

  function units(f) {
    if (f.len <= 0) return [];
    return Array.from({ length: PER_ROUTE }, (_, k) => {
      const m = (f.len * k / PER_ROUTE + SPEED * Date.now() / 1000) % f.len;
      let i = 1;
      while (i < f.cum.length - 1 && f.cum[i] < m) i++;
      const a = f.pts[i - 1], b = f.pts[i], t = (m - f.cum[i - 1]) / ((f.cum[i] - f.cum[i - 1]) || 1);
      const n = f.ri * 100 + k + 1;
      return {
        id: 900000 + n, account_id: 900000 + n,
        unit_code: `SIM-${String(f.ri + 1).padStart(2, '0')}-${k + 1}`, plate_no: 'TEST', capacity: 16,
        lat: a[0] + (b[0] - a[0]) * t, lng: a[1] + (b[1] - a[1]) * t, heading: bearing(a, b),
        direction: null, display_status: 'on_route', driver_status: 'on_route',
        eta_minutes: null, eta_dist_km: null, departure_time: null, stale: false,
        updated_at: new Date().toISOString(), route_name: f.r.name, driver_name: 'Simulated'
      };
    });
  }

  const reply = data => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });

  window.fetch = async (input, init) => {
    const url = String(input && input.url || input);
    if (url.includes('action=live_jeepneys'))
      return reply({ ok: true, jeepneys: (await loadFleet()).flatMap(units) });
    if (url.includes('action=routes'))
      return reply({ ok: true, routes: (await loadFleet()).map(f => {
        const j = units(f);
        return { ...f.r, jeepneys: j, live_count: j.length };
      }) });
    return realFetch(input, init);
  };

  addEventListener('DOMContentLoaded', () => {
    const tag = document.createElement('div');
    tag.textContent = 'SIMULATION – not real jeepneys';
    tag.style.cssText = 'position:fixed;left:10px;top:84px;z-index:9998;background:#7c3aed;color:#fff;font:700 10px sans-serif;padding:4px 9px;border-radius:99px;pointer-events:none';
    document.body.appendChild(tag);
  });
})();