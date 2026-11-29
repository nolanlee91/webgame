// Đọc nhanh mặc định (D13, quyết định chủ dự án): Vụ 1 tắt (vụ hướng dẫn, đọc từng dòng để làm quen nhân vật và cách chơi),
// từ Vụ 2 trở đi bật — NẾU người chơi chưa từng bấm công tắc (chưa có khoá "tth.fastread").
// Đã bấm công tắc (lưu "1" / "0") thì luôn theo lựa chọn đó ở mọi vụ.
export const FASTREAD_KEY = "tth.fastread";
export const FASTREAD_FROM_CASE = 2;

/** stored: giá trị trong localStorage ("1" | "0" | null); caseNo: số thứ tự vụ (1…12; 0 / không rõ ⇒ coi như Vụ 1). */
export function fastReadFor(stored, caseNo) {
  if (stored === "1") return true;
  if (stored === "0") return false;
  return (Number(caseNo) || 0) >= FASTREAD_FROM_CASE;
}
