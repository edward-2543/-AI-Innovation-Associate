// js/data/menu.js
// -----------------------------------------------------------------------
// Pure data, no logic here. js/ai/bot.js and js/ui/menu.js both read this
// same array so nothing has to be duplicated or guessed at reply-time.
//
// has_milk -> lets the bot separate "recommend a milk drink" from
//             "I'm allergic to milk" (two very different questions).
// temp     -> 'hot' | 'cold' | 'both' | null (null = not a drink, e.g. bakery).
// branches -> 'all' (every branch carries it) OR an array of branch ids
//             (see js/data/branches.js) for items exclusive to specific
//             branches. This replaced a plain `exclusive: true` boolean so
//             the UI can say WHICH branch an item is exclusive to, not
//             just that it's exclusive to "the current branch" generically.
// -----------------------------------------------------------------------

const allMenu = [
  {name:'ไทยริกาโน่', cat:'กาแฟ', sweet:false, has_milk:false, temp:'both', price:65, emoji:'☕', branches:'all'},
  {name:'อเมริกาโนเย็น', cat:'กาแฟ', sweet:false, has_milk:false, temp:'cold', price:45, emoji:'☕', branches:'all'},
  {name:'ลาเต้ร้อน', cat:'กาแฟ', sweet:false, has_milk:true, temp:'hot', price:55, emoji:'☕', branches:'all'},
  {name:'เอสเพรสโซ่', cat:'กาแฟ', sweet:false, has_milk:false, temp:'hot', price:45, emoji:'☕', branches:'all'},
  {name:'กาแฟโบราณ', cat:'กาแฟ', sweet:true, has_milk:true, temp:'both', price:45, emoji:'☕', branches:['sukhumvit24']},
  {name:'ชาไทยเย็น', cat:'ชาไทย', sweet:true, has_milk:true, temp:'cold', price:45, emoji:'🧋', branches:'all'},
  {name:'ชาไทยหวานน้อย', cat:'ชาไทย', sweet:false, has_milk:true, temp:'cold', price:45, emoji:'🧋', branches:'all'},
  {name:'ชาไทยลาเต้', cat:'ชาไทย', sweet:true, has_milk:true, temp:'cold', price:55, emoji:'🧋', branches:'all'},
  {name:'สามทหารเสือ', cat:'ชาไทย', sweet:true, has_milk:true, temp:'cold', price:65, emoji:'🧋', branches:['pt-rama9']},
  {name:'ชาไทยโบราณต้นตำรับ', cat:'ชาไทย', sweet:true, has_milk:true, temp:'both', price:59, emoji:'🧋', branches:['pt-ramintra']},
  {name:'มัทฉะลาเต้', cat:'มัทฉะ', sweet:true, has_milk:true, temp:'both', price:65, emoji:'🍵', branches:'all'},
  {name:'มัทฉะลาเต้น้ำตาลโตนด', cat:'มัทฉะ', sweet:true, has_milk:true, temp:'cold', price:69, emoji:'🍵', branches:['centralworld']},
  {name:'ชาเขียวปั่น', cat:'มัทฉะ', sweet:true, has_milk:false, temp:'cold', price:59, emoji:'🍵', branches:'all'},
  {name:'มัทฉะสตรอว์เบอร์รี', cat:'มัทฉะ', sweet:true, has_milk:true, temp:'cold', price:69, emoji:'🍵', branches:'all'},
  {name:'ช็อกโกแลตเย็น', cat:'ช็อกโกแลต', sweet:true, has_milk:true, temp:'cold', price:55, emoji:'🍫', branches:'all'},
  {name:'ช็อกโกแลตปั่น', cat:'ช็อกโกแลต', sweet:true, has_milk:true, temp:'cold', price:59, emoji:'🍫', branches:'all'},
  {name:'มะม่วงปั่น', cat:'ปั่น', sweet:true, has_milk:false, temp:'cold', price:59, emoji:'🥭', branches:'all'},
  {name:'มะม่วงเบา', cat:'ปั่น', sweet:false, has_milk:false, temp:'cold', price:55, emoji:'🥭', branches:'all'},
  {name:'สตรอว์เบอร์รีปั่น', cat:'ปั่น', sweet:true, has_milk:true, temp:'cold', price:59, emoji:'🍓', branches:'all'},
  {name:'เอสเพรสโซ่มะพร้าวอ่อน', cat:'กาแฟ', sweet:true, has_milk:false, temp:'cold', price:69, emoji:'☕', branches:['pt-bangna']},
  {name:'วาฟเฟิลเนยสด', cat:'เบเกอรี', sweet:true, has_milk:true, temp:null, price:49, emoji:'🧇', branches:'all'},
  {name:'วาฟเฟิลไอศกรีม', cat:'เบเกอรี', sweet:true, has_milk:true, temp:null, price:69, emoji:'🧇', branches:'all'},
  {name:'ครัวซองต์เนยสด', cat:'เบเกอรี', sweet:false, has_milk:true, temp:null, price:45, emoji:'🥐', branches:'all'},
  {name:'บราวนี่', cat:'เบเกอรี', sweet:true, has_milk:true, temp:null, price:49, emoji:'🍫', branches:'all'},
  {name:'ลาเต้เย็นน้ำตาลมะพร้าว', cat:'กาแฟ', sweet:true, has_milk:true, temp:'cold', price:59, emoji:'☕', branches:'all'}
];

// Helper used by both js/ai/bot.js and js/ui/menu.js — one place to answer
// "is this item exclusive, and if so which branch(es)".
function isExclusiveTo(item, branchId) {
  return Array.isArray(item.branches) && item.branches.includes(branchId);
}

function isAvailableAt(item, branchId) {
  return item.branches === 'all' || isExclusiveTo(item, branchId);
}
