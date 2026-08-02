// js/data/db.js
// -----------------------------------------------------------------------
// Thin wrapper around Supabase so the rest of the app (franchise.js,
// chat.js, member.js) never touches the Supabase client directly — they
// just call saveFranchiseApplication(), logChatMessage(), etc. If you ever
// swap database providers later, only this file needs to change.
//
// IMPORTANT: if supabase-config.js still has the placeholder values (you
// haven't set up your own project yet), everything here silently no-ops
// instead of throwing errors, so the site still works exactly like before
// — you just won't get persistence until you fill in the config.
// -----------------------------------------------------------------------

const dbReady = typeof SUPABASE_URL === 'string' &&
  !SUPABASE_URL.includes('YOUR-PROJECT-REF') &&
  typeof supabase !== 'undefined';

const db = dbReady ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

if (!dbReady) {
  console.warn('[db.js] Supabase not configured yet — data will not be saved. See js/data/supabase-config.js');
}

// Populated once by js/ui/member.js on page load, then read synchronously
// from anywhere (e.g. js/ai/bot.js) — same pattern as currentBranchId in
// js/data/branches.js. The chatbot is a plain synchronous function, so it
// can't `await` a database call mid-conversation; instead the data is
// fetched once up front and cached here.
let currentMemberProfile = null;
let allPromotions = [];

// A random id stored in this browser's localStorage so the same visitor's
// member profile persists across visits, without needing real login.
function getVisitorId() {
  let id = localStorage.getItem('punthai_visitor_id');
  if (!id) {
    id = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('punthai_visitor_id', id);
  }
  return id;
}

async function saveFranchiseApplication({ fund, location, experience, verdict }) {
  if (!db) return;
  const { error } = await db.from('franchise_applications').insert({
    fund, location, experience, verdict
  });
  if (error) console.error('[db.js] saveFranchiseApplication failed:', error.message);
}

async function logChatMessage(message, botReply) {
  if (!db) return;
  const { error } = await db.from('chat_logs').insert({
    visitor_id: getVisitorId(),
    branch_id: typeof currentBranchId !== 'undefined' ? currentBranchId : null,
    message,
    bot_reply: botReply
  });
  if (error) console.error('[db.js] logChatMessage failed:', error.message);
}

async function loadMemberProfile() {
  if (!db) return null;
  const visitorId = getVisitorId();
  const { data, error } = await db
    .from('member_profiles')
    .select('*')
    .eq('visitor_id', visitorId)
    .maybeSingle();
  if (error) {
    console.error('[db.js] loadMemberProfile failed:', error.message);
    return null;
  }
  return data;
}

async function ensureMemberProfile() {
  if (!db) return null;
  const existing = await loadMemberProfile();
  if (existing) return existing;

  const visitorId = getVisitorId();
  const defaults = {
    visitor_id: visitorId,
    points: 1240,
    allergy_note: 'แพ้นมวัว (สั่งนมข้าวโอ๊ตแทน)',
    prefers_less_sweet: true,
    favorites: ['ไทยริกาโน่', 'ชาไทยหวานน้อย', 'มัทฉะลาเต้']
  };
  const { data, error } = await db.from('member_profiles').insert(defaults).select().single();
  if (error) {
    console.error('[db.js] ensureMemberProfile failed:', error.message);
    return null;
  }
  return data;
}

// Same list for every branch (no branch filtering) — returns active
// promotions sorted cheapest-first, so both the member card and the
// chatbot can just take the list as-is without re-sorting.
async function loadPromotions() {
  if (!db) return [];
  const { data, error } = await db
    .from('promotions')
    .select('*')
    .eq('active', true)
    .order('points_required', { ascending: true });
  if (error) {
    console.error('[db.js] loadPromotions failed:', error.message);
    return [];
  }
  return data || [];
}
