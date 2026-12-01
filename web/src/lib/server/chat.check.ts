// 확인: npx jiti src/lib/server/chat.check.ts
import assert from "node:assert";
import { fixedReply, isCrisis, titleOf } from "./chat";

for (const t of ["요즘 너무 힘들어 다 사라지고 싶어", "그냥 죽고싶다", "자해를 했어", "살기 싫어", "목숨을 끊고 싶어"]) assert(isCrisis(t), t);
for (const t of ["요즘 연애운은 어때?", "이 일 때문에 죽겠다 진짜 바빠", "사라진 지갑 찾았어"]) assert(!isCrisis(t), t);

assert.equal(titleOf("요즘 연애운은 어때?"), "요즘 연애운은 …");
assert.equal(titleOf("이직 고민이야"), "이직 고민이야");
assert.equal(titleOf("12345678"), "12345678");
assert.equal(titleOf("  줄바꿈\n  있음  "), "줄바꿈 있음");
// 안전 확인 흐름 (07-B 02 → 04 → 05/06)
assert.equal(fixedReply("그냥 죽고싶다", null)?.crisis, "ask");
assert.equal(fixedReply("그런 생각이 있어", "ask")?.crisis, "risk");
assert.equal(fixedReply("잘 모르겠어", "ask")?.crisis, "risk");
assert.equal(fixedReply("그런 생각은 아니야", "ask"), null);
assert.equal(fixedReply("지금 당장은 아니야", "risk")?.crisis, "counsel");
assert.equal(fixedReply("이미 다쳤거나 곧 해칠 것 같아", "risk")?.crisis, "emergency");
assert.equal(fixedReply("판단하기 어려워", "risk")?.crisis, "emergency");
assert.equal(fixedReply("잘 모르겠어", null), null); // 질문 없이 온 말은 AI로
console.log("chat ok");
