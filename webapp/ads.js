// DAVRA reklama moduli. O'yindan alohida: provayder ulanmagan bo'lsa (hozir shunday)
// show() darhol false qaytaradi va o'yin odatdagidek davom etadi.
// Provayder ulash: window.DavraAds.provider = async (placement) => { ...; return true; }
(function () {
  const MIN_GAP = 3 * 60 * 1000; // ikki reklama orasida kamida 3 daqiqa
  const PLACEMENTS = new Set(["before_game", "after_game"]);
  let last = 0;
  const Ads = {
    enabled: false,
    provider: null,
    async show(placement) {
      try {
        if (!Ads.enabled || typeof Ads.provider !== "function" || !PLACEMENTS.has(placement)) return false;
        if (Date.now() - last < MIN_GAP) return false;
        last = Date.now();
        // reklama 8 soniyadan uzoq "osilib" qolsa o'yinni to'xtatib turmaymiz
        return await Promise.race([Promise.resolve(Ads.provider(placement)), new Promise((r) => setTimeout(() => r(false), 8000))]);
      } catch (e) {
        return false;
      }
    },
  };
  window.DavraAds = Ads;
})();
