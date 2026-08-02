// js/ui/branch.js
// -----------------------------------------------------------------------
// Populates the branch <select>, handles switching branches (which
// re-renders the menu via renderMenu() in menu.js), and implements
// "หาสาขาใกล้ฉัน" using the browser's real geolocation API + straight-line
// distance to each branch's lat/lng (js/data/branches.js) — this replaces
// the old hardcoded "ห่างจากคุณ 1.2 กม." placeholder text with a real
// calculation.
// -----------------------------------------------------------------------

function populateBranchSelect() {
  const select = document.getElementById('branch-select');
  select.innerHTML = allBranches
    .map(b => `<option value="${b.id}">${b.name}</option>`)
    .join('');
  select.value = currentBranchId;
  select.addEventListener('change', () => setBranch(select.value));
}

function setBranch(branchId, distanceKm) {
  currentBranchId = branchId;
  const branch = getCurrentBranch();

  const exclusiveCount = allMenu.filter(m => isExclusiveTo(m, branchId)).length;
  const totalCount = allMenu.filter(m => isAvailableAt(m, branchId)).length;

  document.getElementById('branch-name').textContent = `📍 สาขา: ${branch.name}`;
  document.getElementById('branch-detail').textContent =
    (typeof distanceKm === 'number' ? `ห่างจากคุณ ${distanceKm.toFixed(1)} กม. • ` : '') +
    `มีเมนูครบ ${totalCount} รายการ • รวมเมนูพิเศษเฉพาะสาขา ${exclusiveCount} รายการ`;

  const titleEl = document.getElementById('menu-section-title');
  if (titleEl) titleEl.textContent = `เมนูสาขา ${branch.name}`;

  const select = document.getElementById('branch-select');
  if (select) select.value = branchId;

  renderMenu();
}

// Haversine formula: straight-line distance in km between two lat/lng points.
function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestBranch() {
  if (!navigator.geolocation) {
    alert('เบราว์เซอร์นี้ไม่รองรับการหาตำแหน่ง ลองเลือกสาขาจากเมนู dropdown แทนได้ครับ');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude, longitude } = pos.coords;
      let nearest = allBranches[0];
      let nearestDist = Infinity;
      for (const b of allBranches) {
        const d = distanceKm(latitude, longitude, b.lat, b.lng);
        if (d < nearestDist) { nearestDist = d; nearest = b; }
      }
      setBranch(nearest.id, nearestDist);
    },
    err => {
      // Permission denied or unavailable — fail quietly and keep whatever
      // branch was already selected, rather than blocking the demo.
      console.warn('[branch.js] geolocation failed:', err.message);
      alert('ขอตำแหน่งไม่สำเร็จครับ (อาจไม่ได้อนุญาต) ลองเลือกสาขาจากเมนู dropdown แทนได้ครับ');
    },
    { timeout: 8000 }
  );
}

populateBranchSelect();
setBranch(currentBranchId);
