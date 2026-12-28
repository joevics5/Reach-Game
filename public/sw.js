// Minimal service worker: lets the app install and keeps static game files available offline.
const CACHE = "reach-v36";
const ASSETS = ["/", "/game/group.js", "/game/game.js", "/game/ai.js", "/game/account.js", "/game/voice.js", "/game/live.js", "/game/ambience.js", "/game/decor.js", "/game/avatar.js", "/game/cast.js", "/game/creator.js", "/game/challenges.js", "/game/scenes/bar.js", "/game/scenes/restaurant.js", "/game/scenes/interview.js", "/game/scenes/electronics.js", "/game/scenes/beverage.js", "/game/scenes/office.js", "/game/scenes/bank.js", "/game/scenes/wedding.js", "/game/scenes/graduation.js", "/game/scenes/debate.js", "/game/scenes/qa.js", "/game/scenes/press.js", "/game/scenes/doorstep.js", "/game/scenes/stadium.js", "/game/scenes/park.js", "/game/scenes/cafeteria.js", "/game/scenes/club.js", "/game/scenes/boardroom.js", "/game/scenes/sharktank.js", "/game/scenes/shop.js", "/game/scenes/clientoffice.js", "/game/scenes/loan.js", "/game/scenes/busstop.js", "/game/scenes/cafe.js", "/vendor/three.min.js", "/icon.svg", "/game/ch-career2.js", "/game/ch-career3.js", "/game/ch-friends2.js", "/game/ch-rel.js", "/game/ch-rizz2.js", "/game/ch-rizz3.js", "/game/ch-speaking2.js", "/game/ch-startup2.js", "/game/scenes/apartment.js", "/game/scenes/bookcafe.js", "/game/scenes/bookshop.js", "/game/scenes/campaignhall.js", "/game/scenes/carlot.js", "/game/scenes/citystreet.js", "/game/scenes/conference.js", "/game/scenes/coworking.js", "/game/scenes/designstudio.js", "/game/scenes/doubledate.js", "/game/scenes/familyhome.js", "/game/scenes/gardenwedding.js", "/game/scenes/gathering.js", "/game/scenes/gym.js", "/game/scenes/influencerhub.js", "/game/scenes/lakeside.js", "/game/scenes/meetingroom.js", "/game/scenes/networkhall.js", "/game/scenes/petpark.js", "/game/scenes/richbay.js", "/game/scenes/riverpark.js", "/game/scenes/rooftop.js", "/game/scenes/salon.js", "/game/scenes/socialevent.js", "/game/scenes/speeddating.js", "/game/scenes/storycircle.js", "/game/scenes/street.js", "/game/scenes/teamdesk.js", "/game/scenes/tvstudio.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
