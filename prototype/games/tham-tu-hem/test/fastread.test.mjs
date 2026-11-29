// D13: Đọc nhanh mặc định theo vụ (Vụ 1 tắt, từ Vụ 2 bật) khi chưa bấm công tắc; đã bấm thì theo lựa chọn ở mọi vụ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fastReadFor, FASTREAD_KEY } from "../core/fastread.js";

test("khoá lưu vẫn là tth.fastread", () => assert.equal(FASTREAD_KEY, "tth.fastread"));
test("người chơi mới, Vụ 1: tắt", () => assert.equal(fastReadFor(null, 1), false));
test("người chơi mới, Vụ 2 và các vụ sau: bật", () => { for (let n = 2; n <= 12; n++) assert.equal(fastReadFor(null, n), true, "vụ " + n); });
test("tự tắt ở Vụ 2 ⇒ Vụ 3 (và mọi vụ) vẫn tắt", () => { for (const n of [1, 2, 3, 7, 12]) assert.equal(fastReadFor("0", n), false, "vụ " + n); });
test("tự bật ở Vụ 1 ⇒ bật ở mọi vụ", () => { for (const n of [1, 2, 3, 7, 12]) assert.equal(fastReadFor("1", n), true, "vụ " + n); });
test("vụ không rõ số (vụ thử / 0) coi như Vụ 1: tắt", () => { assert.equal(fastReadFor(null, 0), false); assert.equal(fastReadFor(null, undefined), false); assert.equal(fastReadFor(undefined, 0), false); });
test("giá trị lạ trong localStorage ⇒ như chưa bấm", () => { assert.equal(fastReadFor("", 1), false); assert.equal(fastReadFor("x", 3), true); });
