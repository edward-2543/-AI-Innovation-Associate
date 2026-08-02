// js/ui/member.js
// -----------------------------------------------------------------------
// On page load: fetch (or create, if first visit) this browser's member
// profile AND the active promotions list from Supabase, store both in the
// globals declared in js/data/db.js (currentMemberProfile, allPromotions)
// so js/ai/bot.js can read them synchronously later, then render the
// "สิทธิสมาชิกของคุณ" section — including which reward chips are
// affordable right now — from that real data instead of hardcoded HTML.
//
// If the database isn't configured yet (see js/data/supabase-config.js),
// both come back empty/null and this file leaves the placeholder HTML
// mostly as-is — nothing breaks, you just won't see live reward chips.
// -----------------------------------------------------------------------

function renderRewardChips() {
  const row = document.getElementById('member-rewards-row');
  if (!row) return;

  if (!allPromotions.length) {
    row.innerHTML = '<p style="color:var(--cream-dim); font-size:0.82rem;">ยังไม่มีโปรโมชั่นตอนนี้ครับ</p>';
    return;
  }

  const points = currentMemberProfile ? Number(currentMemberProfile.points) : 0;

  row.innerHTML = allPromotions.map(promo => {
    const affordable = points >= promo.points_required;
    return `
      <div class="reward-chip ${affordable ? 'ready' : ''}">
        <b>${Number(promo.points_required).toLocaleString('th-TH')} แต้ม</b>${promo.title}
      </div>
    `;
  }).join('');
}

async function renderMemberProfile() {
  const [profile, promotions] = await Promise.all([
    ensureMemberProfile(),
    loadPromotions()
  ]);

  currentMemberProfile = profile;
  allPromotions = promotions;

  if (profile) {
    const pointsEl = document.getElementById('member-points');
    if (pointsEl) pointsEl.textContent = Number(profile.points).toLocaleString('th-TH');

    const tagsEl = document.getElementById('member-allergy-tags');
    if (tagsEl) {
      tagsEl.innerHTML = '';
      if (profile.allergy_note) {
        const t = document.createElement('span');
        t.className = 'tag';
        t.style.color = '#B5651D';
        t.style.borderColor = '#B5651D';
        t.textContent = profile.allergy_note;
        tagsEl.appendChild(t);
      }
      if (profile.prefers_less_sweet) {
        const t = document.createElement('span');
        t.className = 'tag';
        t.textContent = 'ชอบหวานน้อย';
        tagsEl.appendChild(t);
      }
    }

    const favEl = document.getElementById('member-fav-list');
    if (favEl && Array.isArray(profile.favorites)) {
      favEl.innerHTML = profile.favorites
        .map(name => `<li><b>${name}</b><span>เมนูโปรด</span></li>`)
        .join('');
    }
  }

  renderRewardChips();
}

renderMemberProfile();
