/* Offline support: try the network first, fall back to the saved copy.
   Raise the number when you publish a new version. */
const CACHE = 'hexward-33';
const FILES = ['./', 'index.html', 'css/style.css', 'font/hexward.ttf', 'js/py.js', 'js/engine.js', 'js/pixel.js', 'js/widgets.js', 'js/manual.js', 'js/app.js', 'missions/chapters.js', 'missions/0-bootcamp.js', 'missions/1-networks.js', 'missions/2-defence.js', 'missions/3-red-team.js', 'missions/4-response.js', 'missions/5-wire.js', 'missions/6-breachlab.js', 'missions/7-hunting.js', 'missions/8-architect.js', 'missions/9-final.js', 'missions/10-people.js', 'missions/11-software.js', 'js/shell.js', 'js/practice.js', 'js/range.js', 'labs/labs.js', 'labs/alerts.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
FILES.push('labs/incidents.js', 'js/incidents.js', 'js/incident-ui.js');
FILES.push('labs/harbour.js', 'js/harbour.js', 'js/skyline.js', 'js/hexos.js');
FILES.push('labs/districts.js', 'js/operations.js', 'js/operations-ui.js');
FILES.push('labs/dead-air.js', 'js/forensics.js', 'js/forensics-ui.js');
FILES.push('labs/soc.js', 'js/soc.js', 'js/soc-ui.js');
FILES.push('labs/academy.js', 'js/academy.js', 'js/academy-kit.js', 'js/academy-ui.js');
FILES.push('labs/change-window.js', 'js/works.js', 'js/works-export.js', 'js/works-ui.js');
FILES.push('labs/switchyard.js', 'js/yard.js', 'js/yard-capture.js', 'js/yard-ui.js');
FILES.push('labs/identity.js', 'js/identity.js', 'js/identity-export.js', 'js/identity-ui.js');
FILES.push('js/code-guide.js', 'js/line-reader.js', 'js/learning.js', 'js/basics.js', 'js/operator.js', 'js/operator-art.js', 'js/operator-ui.js', 'js/first-shift.js');
FILES.push('labs/station.js', 'js/station.js', 'js/station-art.js', 'js/station-export.js', 'js/station-ui.js');
FILES.push('labs/cloud.js', 'js/cloud.js', 'js/cloud-art.js', 'js/cloud-export.js', 'js/cloud-ui.js');
FILES.push('labs/intel.js', 'js/intel.js', 'js/intel-art.js', 'js/intel-export.js', 'js/intel-ui.js');
FILES.push('labs/turnstile.js', 'js/turnstile.js', 'js/turnstile-art.js', 'js/turnstile-export.js', 'js/turnstile-ui.js');
FILES.push('labs/cold.js', 'js/cold.js', 'js/cold-art.js', 'js/cold-export.js', 'js/cold-ui.js');
FILES.push('labs/night.js', 'js/night.js', 'js/night-art.js', 'js/night-export.js', 'js/night-ui.js');
FILES.push('labs/highrise.js', 'js/highrise.js', 'js/highrise-art.js', 'js/highrise-export.js', 'js/highrise-ui.js');
FILES.push('labs/crosscurrent.js', 'js/crosscurrent.js', 'js/meridian-art.js', 'js/cross-export.js', 'js/cross-ui.js');
FILES.push('labs/roam.js', 'labs/street-calls.js', 'js/roam.js', 'js/roam-art.js', 'js/roam-export.js', 'js/roam-ui.js');
FILES.push('labs/underground.js', 'js/underground.js', 'js/under-art.js', 'js/under-export.js', 'js/under-ui.js');
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hexward-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
