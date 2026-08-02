// js/ui/franchise.js
// -----------------------------------------------------------------------
// Franchise pre-screening form logic. Separate from chat.js because it's
// a different feature (a form, not a chat) even though both are
// "AI helps you decide something" in spirit.
// -----------------------------------------------------------------------

function checkBiz() {
  const fund = document.getElementById('biz-fund').value;
  const exp = document.getElementById('biz-exp').value;
  const loc = document.getElementById('biz-location').value;
  const result = document.getElementById('biz-result');

  let verdictClass = 'good', verdictText = 'มีแนวโน้มผ่านเกณฑ์เบื้องต้น ✅', notes = [];

  if (fund === 'low') {
    verdictClass = 'warn';
    verdictText = 'ทุนเริ่มต้นต่ำกว่าเกณฑ์ที่แนะนำ ⚠️';
    notes.push('งบลงทุนขั้นต่ำที่แนะนำสำหรับสาขามาตรฐานคือ 500,000 บาทขึ้นไป');
    notes.push('แนะนำให้ลองรูปแบบคีออสก์ขนาดเล็กแทนสาขาเต็มรูปแบบ');
  } else {
    notes.push('งบลงทุนอยู่ในเกณฑ์ที่เหมาะสมสำหรับการเปิดสาขา');
  }

  if (exp === 'none') {
    notes.push('ไม่มีประสบการณ์ธุรกิจเครื่องดื่มมาก่อน — ทีมงานจะจัดอบรมเพิ่มเติมให้ก่อนเปิดร้าน');
  } else {
    notes.push('มีประสบการณ์ธุรกิจเครื่องดื่มแล้ว ช่วยลดระยะเวลาการอบรมได้');
  }

  if (loc === 'station') {
    notes.push('ทำเลปั๊มน้ำมัน/ริมทาง ตรงกับโมเดลสาขาหลักของพันธุ์ไทยในเครือ PTG');
  } else {
    notes.push('ทีมงานจะช่วยประเมินศักยภาพทำเลที่เลือกอีกครั้งก่อนอนุมัติ');
  }

  result.classList.toggle('ready', verdictClass === 'good');
  result.innerHTML = `
    <div class="verdict ${verdictClass}">${verdictText}</div>
    <ul>${notes.map(n => `<li>${n}</li>`).join('')}</ul>
    <p style="font-size:0.8rem; color:var(--cream-dim); margin-top:6px;">ผลประเมินนี้เป็นเพียงการคัดกรองเบื้องต้นด้วย AI เท่านั้น ทีมงานจะติดต่อกลับเพื่อยืนยันรายละเอียดอีกครั้ง</p>
  `;

  // Fire-and-forget: save this submission to the shared database so every
  // application shows up in one place (e.g. for a future admin view),
  // instead of only existing in this one browser tab.
  saveFranchiseApplication({ fund, location: loc, experience: exp, verdict: verdictText });
}
