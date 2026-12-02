// 확인: npx jiti src/lib/server/chat.check.ts
import assert from "node:assert";
import { fixedReply, isCrisis, pillarsText, titleOf } from "./chat";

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
// 원국 (예시 사주 을유·을유·병진·기해)
assert.equal(
  pillarsText({ year: "을유", month: "을유", day: "병진", hour: "기해" }),
  [
    "- 시주 기해: 천간 기(흙, 상관), 지지 해(물, 편관)",
    "- 일주 병진: 천간 병(불, 일간, 나 자신), 지지 진(흙, 식신)",
    "- 월주 을유: 천간 을(나무, 정인), 지지 유(쇠, 정재)",
    "- 연주 을유: 천간 을(나무, 정인), 지지 유(쇠, 정재)",
  ].join("\n"),
);
assert.match(pillarsText({ year: "을유", month: "을유", day: "병진", hour: null }), /시주: 태어난 시간을 몰라 비어 있음/);
console.log("chat ok");
