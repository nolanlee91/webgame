// E2E D13: Đọc nhanh mặc định theo vụ, qua giao diện thật (390×844, chạm).
// Chạy: PORT=8951 node server.js  rồi  PORT=8951 CDP_PORT=8952 node prototype/games/tham-tu-hem/test/e2e-fastread.mjs
// Kiểm 4 trường hợp (quyết định chủ dự án D13):
//  1. người chơi mới, Vụ 1 ⇒ tắt;   2. người chơi mới, Vụ 2 ⇒ bật;
//  3. tự tắt ở Vụ 2 ⇒ Vụ 3 vẫn tắt; 4. tự bật ở Vụ 1 ⇒ bật ở Vụ 2, Vụ 3, Vụ 7 (mùa 2).
import { launch, sleep } from "./cdp.mjs";
import { CASES } from "../data/cases/index.js";
import { shotDir } from "../../_shared/test/lk-temp.mjs";

const OUT = process.argv[2] || shotDir("tham-tu-fastread"), PORT = process.env.PORT || 8871, ORIGIN = `http://127.0.0.1:${PORT}`;
const b = await launch(OUT, Number(process.env.CDP_PORT) || 9681);
await b.view(390, 844, true, 3); await b.touch(true);
let fails = 0;
const check = (n, c, d = "") => { console.log((c ? "PASS " : "FAIL ") + n + (d ? " — " + d : "")); if (!c) fails++; };
const waitFor = async (expr, ms = 6000) => { for (let t = 0; t < ms; t += 80) { if (await b.ev(expr).catch(() => false)) return true; await sleep(80); } return false; };
async function tap(sel) {
  if (!(await waitFor(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});return !!e&&!e.closest('[hidden]')&&e.getBoundingClientRect().width>0})()`))) throw new Error("không thấy " + sel);
  const p = await b.ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'nearest',inline:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  await b.tap(...p); await sleep(120);
}
async function clearAll() {
  await b.send("Page.navigate", { url: "about:blank" }); await sleep(200);
  await b.send("Storage.clearDataForOrigin", { origin: ORIGIN, storageTypes: "local_storage" });
}
// mở vụ số no (1…12) như người chơi đã phá các vụ trước; giữ nguyên khoá tth.fastread đang có
async function openCase(no) {
  const idx = no - 1, id = CASES[idx].id;
  const fr = await b.ev("localStorage.getItem('tth.fastread')").catch(() => null);
  await b.nav(`${ORIGIN}/games/tham-tu-hem/?fast=1`);
  await b.ev("__game.store.wipe()");
  await b.ev(`(()=>{const solved={};${JSON.stringify(CASES.slice(0, idx).map((c) => c.id))}.forEach(i=>solved[i]={stars:3,rep:100,times:1,last:3});localStorage.setItem('wgp.tham-tu-hem.v1',JSON.stringify({v:1,name:'Bot',rep:100*${idx},solved,runs:{},flags:{s2intro:1}}));${fr === null ? "localStorage.removeItem('tth.fastread')" : `localStorage.setItem('tth.fastread',${JSON.stringify(fr)})`}})()`);
  await b.nav(`${ORIGIN}/games/tham-tu-hem/?fast=1`);
  await tap("#startBtn");
  await tap(`[data-case="${id}"]`);
  if (!(await waitFor("__game.dialogOpen"))) throw new Error("Vụ " + no + ": không mở thoại");
  await sleep(250);
}
const state = () => b.ev(`({pressed:document.querySelector('#fastReadBtn').getAttribute('aria-pressed'),passage:!!document.querySelector('.dlg-box.fastread'),card:!!document.querySelector('.dlg-box.is-card'),stored:localStorage.getItem('tth.fastread')})`);
const isOn = (s) => s.pressed === "true" && (s.passage || s.card);
const isOff = (s) => s.pressed === "false" && !s.passage;

try {
  // 1. người chơi mới, Vụ 1
  await clearAll(); await openCase(1);
  let s = await state();
  check("1. người chơi mới, Vụ 1: Đọc nhanh tắt (aria-pressed=false, gõ từng dòng)", isOff(s) && s.stored === null, JSON.stringify(s));
  await b.shot(`${OUT}/vu1-moi.png`);

  // 2. người chơi mới, Vụ 2
  await clearAll(); await openCase(2);
  s = await state();
  check("2. người chơi mới, Vụ 2: Đọc nhanh bật sẵn (aria-pressed=true, cả đoạn), chưa ghi khoá", isOn(s) && s.stored === null, JSON.stringify(s));
  await b.shot(`${OUT}/vu2-moi.png`);

  // 3. tự tắt ở Vụ 2 ⇒ Vụ 3 vẫn tắt
  await tap("#fastReadBtn"); await sleep(250);
  s = await state();
  check("3a. Vụ 2 bấm công tắc ⇒ tắt, lưu '0'", isOff(s) && s.stored === "0", JSON.stringify(s));
  await openCase(3);
  s = await state();
  check("3b. đã tự tắt ở Vụ 2 ⇒ Vụ 3 vẫn tắt", isOff(s) && s.stored === "0", JSON.stringify(s));

  // 4. tự bật ở Vụ 1 ⇒ bật ở mọi vụ
  await clearAll(); await openCase(1);
  await tap("#fastReadBtn"); await sleep(250);
  s = await state();
  check("4a. Vụ 1 bấm công tắc ⇒ bật, lưu '1'", isOn(s) && s.stored === "1", JSON.stringify(s));
  for (const no of [1, 2, 3, 7]) {
    await openCase(no);
    s = await state();
    check(`4b. đã tự bật ở Vụ 1 ⇒ Vụ ${no} bật`, isOn(s) && s.stored === "1", JSON.stringify(s));
  }
} catch (e) { check("kịch bản", false, e.message); await b.shot(`${OUT}/LOI-fastread.png`).catch(() => {}); }

const errs = b.errors.filter((e) => !/net::ERR_CACHE_OPERATION_NOT_SUPPORTED/.test(e));
check("0 lỗi console", !errs.length, errs.slice(0, 5).join(" | "));
b.close();
console.log(fails ? `${fails} FAIL` : "E2E-ĐỌC-NHANH ĐẠT");
process.exit(fails ? 1 : 0);
