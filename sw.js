// 별빛 거울: 인터넷이 되면 항상 최신 파일을 받고, 안 될 때만 저장해 둔 파일을 써요.
// (예전 화면이나 예전 게임 파일이 남지 않도록 저장본을 먼저 쓰지 않아요.)
const CACHE = "byeolbit-v8";
const SHELL = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // APK 파일은 저장하지 않아요. 항상 최신 파일을 받아요.
  if (url.pathname.includes("/APK_완성본/")) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || caches.match("./index.html")))
  );
});
