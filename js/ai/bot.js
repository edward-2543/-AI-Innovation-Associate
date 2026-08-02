// js/ai/bot.js
// -----------------------------------------------------------------------
// HOW THIS BOT WORKS (rule-based keyword matching, NOT a real AI model)
//
// This does not call any AI model. It reads the user's message, detects a
// few independent "signals" (avoid milk? want milk? less sweet? cold/hot?
// a category?), then filters allMenu (js/data/menu.js) by whichever
// signals were detected, combined together. This is different from a
// simple "first matching intent wins" list — it lets someone ask for
// several things at once, e.g. "มัทฉะเย็นหวานน้อยไม่ใส่นม" and get all
// four conditions applied together.
//
// Order still matters for the SIGNALS THEMSELVES though: avoidMilk is
// checked before wantMilk, and wantMilk explicitly excludes avoidMilk,
// so "แพ้นม" can never accidentally also trigger "wants milk".
//
// To extend: add a new signal (regex + a filter condition below), or add
// a new `cat` mapping. To upgrade to a REAL AI later (handles rephrasing,
// typos, slang), replace the body of getBotReply() with a fetch() call to
// a backend endpoint (see /backend) instead of regex — never call the
// Claude API directly from this file with an API key, since that would
// expose the key to anyone who views the page source.
// -----------------------------------------------------------------------

function getBotReply(q) {
  const text = q.toLowerCase();

  // Franchise questions are handled separately and short-circuit early —
  // they're not a menu filter, they're a redirect to a different section.
  if (/แฟรนไชส์|แฟรนชาย|ลงทุน|เปิดร้าน|สมัครแฟรน/.test(text)) {
    return 'สนใจเปิดแฟรนไชส์พันธุ์ไทยเลยใช่ไหมครับ 🐘 ลองเลื่อนลงไปที่ส่วน <b>"สนใจร่วมทำธุรกิจแฟรนไชส์"</b> ด้านล่าง แล้วกรอกงบลงทุนกับทำเล เพื่อให้ผมประเมินเบื้องต้นได้เลยครับ';
  }

  // "What can I redeem / how many points do I have" — its own
  // short-circuit, same pattern as the branch-exclusive one above. Reads
  // currentMemberProfile / allPromotions, which are plain global variables
  // populated once by js/ui/member.js on page load (see js/data/db.js for
  // why: this function is synchronous and can't `await` mid-conversation).
  if (/โปร|ส่วนลด|แลกแต้ม|แต้ม.*(พอ|แลก)|(พอ|แลก).*แต้ม|แต้มฉัน|แต้มของฉัน/.test(text)) {
    if (!currentMemberProfile) {
      return 'ตอนนี้ช้างน้อยยังดึงข้อมูลแต้มของคุณไม่ได้ครับ 🐘 ลองรีเฟรชหน้าเว็บอีกครั้ง หรือเลื่อนไปดูที่ส่วน "สิทธิสมาชิกของคุณ" ได้เลยครับ';
    }
    if (!allPromotions.length) {
      return `ตอนนี้คุณมี <b>${Number(currentMemberProfile.points).toLocaleString('th-TH')} แต้ม</b> ครับ 🐘 แต่ยังโหลดรายการโปรโมชั่นไม่ได้ ลองเช็คที่ส่วน "สิทธิสมาชิกของคุณ" อีกครั้งนะครับ`;
    }

    const points = Number(currentMemberProfile.points);
    const affordable = allPromotions.filter(p => p.points_required <= points);
    const nextUp = allPromotions.find(p => p.points_required > points);

    let reply = `ตอนนี้คุณมี <b>${points.toLocaleString('th-TH')} แต้ม</b> ครับ 🐘 `;

    if (affordable.length > 0) {
      const list = affordable.map(p => p.title).join(', ');
      reply += `แลกได้เลยตอนนี้: <b>${list}</b> `;
    } else {
      reply += 'ยังแลกโปรไหนไม่ได้เลยครับ ';
    }

    if (nextUp) {
      const need = nextUp.points_required - points;
      reply += `อีก ${need.toLocaleString('th-TH')} แต้มจะได้ <b>${nextUp.title}</b> ครับ`;
    } else if (affordable.length > 0) {
      reply += '(แลกได้ครบทุกโปรที่มีอยู่ตอนนี้แล้วครับ 🎉)';
    }

    return reply;
  }

  // "What's special/exclusive to this branch?" — its own short-circuit
  // because it's not really a filter combination, it's a direct question
  // about the currently selected branch (see js/data/branches.js).
  if (/เฉพาะสาขา|พิเศษ.*สาขา|สาขานี้มีอะไร|เมนูพิเศษ/.test(text)) {
    const branch = getCurrentBranch();
    const exclusives = allMenu.filter(m => isExclusiveTo(m, branch.id));
    if (exclusives.length === 0) {
      return `สาขา <b>${branch.name}</b> ตอนนี้ยังไม่มีเมนูเฉพาะสาขาครับ 🐘 แต่มีเมนูมาตรฐานครบทุกหมวดเลยครับ`;
    }
    const items = exclusives.map(m => m.name).join(', ');
    return `สาขา <b>${branch.name}</b> มีเมนูเฉพาะสาขานี้ครับ 🐘 ⭐ <b>${items}</b>`;
  }

  // avoidMilk checked first and wantMilk explicitly excludes it, so a
  // message like "แพ้นม" can never also satisfy "wants milk".
  const avoidMilk = /แพ้นม|ไม่ใส่นม|ไม่เอานม|ไม่มีนม|วีแกน|เจ/.test(text);
  const wantMilk = /เมนูนม|นมสด|ใส่นม/.test(text) && !avoidMilk;
  const lessSweet = /หวานน้อย|ไม่หวาน|น้ำตาลน้อย/.test(text);
  const isCold = /เย็น|ปั่น|ฟรัปเป้/.test(text);
  const isHot = /ร้อน/.test(text);

  // Category detection now also checks for negation ("ไม่เอากาแฟ",
  // "ไม่ชอบกาแฟ") *before* the category word. Previously any mention of
  // "กาแฟ" set cat = 'กาแฟ' regardless of "ไม่" in front of it, so "ไม่เอา
  // กาแฟ" was treated as a request FOR coffee instead of an exclusion.
  // We check negation first per category; if negated, it goes into
  // excludeCat instead of cat.
  const catDefs = [
    { name: 'กาแฟ', re: /กาแฟ|อเมริกาโน|ลาเต้|เอสเพรสโซ/ },
    { name: 'ชาไทย', re: /ชาไทย|ชาเย็น/ },
    { name: 'มัทฉะ', re: /มัทฉะ|ชาเขียว/ },
    { name: 'ช็อกโกแลต', re: /ช็อกโกแลต|โกโก้/ },
    { name: 'ปั่น', re: /ผลไม้|มะม่วง|สตรอว์เบอร์รี/ }
  ];

  let cat = null;
  let excludeCat = null;
  for (const c of catDefs) {
    if (!c.re.test(text)) continue;
    const negRe = new RegExp('ไม่(?:เอา|ชอบ|กิน|ดื่ม)?.{0,4}(?:' + c.re.source + ')');
    if (negRe.test(text)) {
      excludeCat = c.name;
    } else {
      cat = c.name;
    }
    break;
  }

  if (!avoidMilk && !wantMilk && !lessSweet && !isCold && !isHot && !cat && !excludeCat) {
    return 'สอบถามได้เลยครับ 🐘 เช่น "อยากได้ชาเขียวปั่นหวานน้อย" "มีเมนูไหนไม่ใส่นมบ้าง" "ไม่เอากาแฟ มีอะไรแนะนำ" "แต้มฉันพอแลกอะไรได้บ้าง" หรือ "สนใจเปิดแฟรนไชส์" ครับ';
  }

  const branch = getCurrentBranch();

  const results = allMenu
    .filter(m => {
      // Never recommend something this branch doesn't actually carry.
      if (!isAvailableAt(m, branch.id)) return false;

      // Bakery items aren't hot/cold drinks, so temperature/milk questions
      // don't apply to them — filter them out rather than guessing.
      if (m.cat === 'เบเกอรี' && (isCold || isHot || avoidMilk || wantMilk)) return false;

      if (avoidMilk && m.has_milk) return false;
      if (wantMilk && !m.has_milk) return false;
      if (lessSweet && m.sweet) return false;
      // Uses the `temp` field from menu-data.js instead of a hardcoded list
      // of item names, so new menu items are handled correctly automatically.
      if (isCold && m.temp !== 'cold' && m.temp !== 'both') return false;
      if (isHot && m.temp !== 'hot' && m.temp !== 'both') return false;
      if (cat && m.cat !== cat) return false;
      if (excludeCat && m.cat === excludeCat) return false;
      return true;
    })
    // Branch-exclusive items float to the top, so if something matches
    // AND is exclusive to this branch, it gets recommended first.
    .sort((a, b) => {
      const aExcl = isExclusiveTo(a, branch.id) ? 0 : 1;
      const bExcl = isExclusiveTo(b, branch.id) ? 0 : 1;
      return aExcl - bExcl;
    });

  if (results.length > 0) {
    const items = results.slice(0, 3).map(m => {
      return isExclusiveTo(m, branch.id) ? `${m.name} ⭐` : m.name;
    }).join(', ');
    let reply = `ช้างน้อยแนะนำ <b>${items}</b> ครับ 🐘 `;

    if (avoidMilk) reply += 'เมนูเหล่านี้ไม่มีส่วนผสมของนมวัวเลยครับ ';
    if (excludeCat) reply += `(ไม่รวมหมวด${excludeCat}ตามที่บอกไว้) `;
    if (lessSweet && !avoidMilk) reply += 'ดื่มง่าย ไม่หวานแสบคอ ';
    if (results.some(m => isExclusiveTo(m, branch.id))) reply += `(⭐ = เมนูเฉพาะสาขา ${branch.name}) `;
    if (results.length > 3) reply += `(นอกจากนี้ยังมีอีก ${results.length - 3} เมนูที่ตรงกับที่คุณต้องการ)`;

    return reply;
  }

  return 'ช้างน้อยหาเมนูที่ตรงกับเงื่อนไขทั้งหมดไม่เจอเลยครับ 🐘 ลองลดเงื่อนไขลงนิดนึง เช่น พิมพ์แค่ "มัทฉะไม่ใส่นม" ดูนะครับ';
}
