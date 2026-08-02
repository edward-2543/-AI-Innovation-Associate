// js/data/branches.js
// -----------------------------------------------------------------------
// Pure data, same pattern as menu.js: no logic here.
//
// lat/lng let js/ui/branch.js calculate real "nearest branch to you" using
// the browser's geolocation API + straight-line distance, instead of the
// old hardcoded "ห่างจากคุณ 1.2 กม." text.
// -----------------------------------------------------------------------

const allBranches = [
  { id: 'sukhumvit24', name: 'สุขุมวิท 24', address: 'ถ.สุขุมวิท แขวงคลองตัน เขตคลองเตย กรุงเทพฯ', lat: 13.7307, lng: 100.5636 },
  { id: 'pt-rama9', name: 'ปั๊ม PT พระราม 9', address: 'ถ.พระราม 9 แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพฯ', lat: 13.7563, lng: 100.5731 },
  { id: 'pt-ramintra', name: 'ปั๊ม PT รามอินทรา', address: 'ถ.รามอินทรา เขตบางเขน กรุงเทพฯ', lat: 13.8272, lng: 100.6304 },
  { id: 'centralworld', name: 'เซ็นทรัลเวิลด์', address: 'ถ.ราชดำริ แขวงปทุมวัน เขตปทุมวัน กรุงเทพฯ', lat: 13.7466, lng: 100.5393 },
  { id: 'pt-bangna', name: 'ปั๊ม PT บางนา', address: 'ถ.บางนา-ตราด เขตบางนา กรุงเทพฯ', lat: 13.6690, lng: 100.6110 }
];

// currentBranchId is shared state (not pure data), kept here rather than
// in js/ui/branch.js on purpose: js/ai/bot.js needs to read it to
// prioritize branch-exclusive items in its recommendations, and bot.js
// loads before the ui/ scripts (see index.html load order comment), so
// this needs to exist before branch.js runs. getCurrentBranch() is the
// one function everyone else should call rather than reading the id
// directly, so the "no branch selected yet" fallback lives in one place.
let currentBranchId = allBranches[0].id;

function getCurrentBranch() {
  return allBranches.find(b => b.id === currentBranchId) || allBranches[0];
}
