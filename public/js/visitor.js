// NZ RAT Software - Visitor Tracker
// Developer: Nawab Zada Hacker ☠️🦅

(async function trackVisitor() {
  try {
    const ipRes = await fetch('https://api.ipify.org?format=json');
    const ipData = await ipRes.json();
    const ip = ipData.ip || 'unknown';

    let geo = { city: 'Unknown', country: 'Unknown' };
    try {
      const geoRes = await fetch('https://ipapi.co/' + ip + '/json/');
      const geoData = await geoRes.json();
      geo.city = geoData.city || 'Unknown';
      geo.country = geoData.country_name || 'Unknown';
    } catch (e) {}

    const visitorId = 'v_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

    await db.ref('visitors/' + visitorId).set({
      ip: ip,
      city: geo.city,
      country: geo.country,
      userAgent: navigator.userAgent,
      page: 'index',
      timestamp: Date.now(),
      date: new Date().toISOString()
    });
  } catch (e) {
    // silent
  }
})();
