// Dàn ý: bộ khung của cả truyện (nhân vật, kết cục, tóm tắt từng chương).
export const newCharacter = () => ({ name: "", role: "", origin: "", bio: "", goal: "" });

// "3. Nàng phát hiện..." hoặc "Chương 3: ..." gán cho chương 3; dòng không số là chương kế tiếp.
export function parseBeats(text, count) {
  const beats = [];
  let at = 0;
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const m = line.match(/^(?:chương\s*)?(\d+)\s*[.:)-]\s*(.*)$/i);
    at = m ? Number(m[1]) : at + 1;
    const beat = (m ? m[2] : line).slice(0, 300);
    if (at >= 1 && at <= count && beat) beats[at - 1] = beat;
  }
  return beats;
}

// Phần người dùng tự nhập luôn được giữ nguyên, AI chỉ điền chỗ trống.
export function mergePlan(ai, input) {
  const characters = ai.characters.map((c) => ({ ...newCharacter(), ...c }));
  input.characters.forEach((mine, i) => {
    const filled = Object.fromEntries(Object.entries(mine).filter(([, v]) => v.trim()));
    const found = characters.findIndex((c) => c.name.trim().toLowerCase() === mine.name.trim().toLowerCase());
    if (found >= 0) characters[found] = { ...characters[found], ...filled };
    else characters.splice(i, 0, { ...newCharacter(), ...filled });
  });
  const chapters = Array.from({ length: input.count }, (_, i) => ({
    title: ai.chapters[i]?.title || "",
    beat: input.beats[i] || ai.chapters[i]?.beat || "",
  }));
  return { world: input.world || ai.world, ending: input.ending || ai.ending, pacing: input.pacing, characters: characters.slice(0, 12), chapters };
}
