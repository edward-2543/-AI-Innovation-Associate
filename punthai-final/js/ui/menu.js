// js/ui/menu.js
// -----------------------------------------------------------------------
// Rendering + filtering for the menu grid. Reads `allMenu` from
// js/data/menu.js and `currentBranchId`/`getCurrentBranch()` from
// js/data/branches.js, but knows nothing about the chatbot — that
// separation keeps each file editable on its own.
// -----------------------------------------------------------------------

const grid = document.getElementById('menu-grid');
let shownCount = 7;

function renderMenu() {
  const branchId = currentBranchId;
  // Only items available at this branch (either 'all' or exclusive to it).
  // Branch-exclusive items are sorted first so the "special to this branch"
  // items are what people see before they hit "show more" — that's the
  // whole point of highlighting them.
  const visible = allMenu
    .filter(item => isAvailableAt(item, branchId))
    .sort((a, b) => {
      const aExcl = isExclusiveTo(a, branchId) ? 0 : 1;
      const bExcl = isExclusiveTo(b, branchId) ? 0 : 1;
      return aExcl - bExcl;
    });

  grid.innerHTML = '';
  const countEl = document.getElementById('menu-count');
  if (countEl) countEl.textContent = visible.length;

  visible.forEach((item, i) => {
    const card = document.createElement('div');
    const exclusiveHere = isExclusiveTo(item, branchId);
    card.className = 'menu-card' + (i >= shownCount ? ' extra hidden' : ' extra');
    card.dataset.cat = item.cat;
    card.dataset.exclusive = exclusiveHere ? '1' : '0';
    card.innerHTML = `
      <div class="menu-thumb" style="background:#00000022;">${item.emoji}</div>
      <div class="menu-name">${item.name}</div>
      <div class="menu-tags">
        <span class="tag">${item.cat}</span>
        ${item.sweet ? '<span class="tag sweet">หวาน</span>' : ''}
        ${exclusiveHere ? '<span class="tag exclusive">เฉพาะสาขานี้</span>' : ''}
      </div>
      <div class="menu-foot">
        <span class="menu-price">฿${item.price}</span>
        <span class="menu-branch">${exclusiveHere ? '⭐ เฉพาะสาขานี้' : 'ทุกสาขา'}</span>
      </div>
    `;
    grid.appendChild(card);
  });

  const remaining = visible.length - shownCount;
  const btn = document.getElementById('show-more-btn');
  if (remaining > 0) {
    btn.textContent = `แสดงเมนูที่เหลือ (${remaining} รายการ)`;
    btn.style.display = 'block';
  } else {
    btn.style.display = 'none';
  }
}

function showAllMenu() {
  document.querySelectorAll('.menu-card.extra').forEach(c => c.classList.remove('hidden'));
  document.getElementById('show-more-btn').style.display = 'none';
}

// `evt` is passed in explicitly from the onclick="" in index.html
// (filterChip('กาแฟ', event)) instead of relying on the global `event`
// object, which some browsers (Safari, mobile) don't provide and would
// throw a ReferenceError on.
function filterChip(tag, evt) {
  showAllMenu();
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (evt && evt.target) evt.target.classList.add('active');

  document.querySelectorAll('.menu-card').forEach(card => {
    if (tag === 'all') { card.classList.remove('hidden'); return; }
    if (tag === 'เฉพาะสาขา') { card.classList.toggle('hidden', card.dataset.exclusive !== '1'); return; }
    card.classList.toggle('hidden', card.dataset.cat !== tag);
  });
}

// Initial render is triggered by js/ui/branch.js (setBranch() calls
// renderMenu() once the branch selector + currentBranchId are ready) —
// not here, to avoid rendering twice on page load.
