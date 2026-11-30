// 확인: npx jiti src/lib/server/chat.check.ts
import assert from "node:assert";
import { isCrisis, titleOf } from "./chat";

for (const t of ["요즘 너무 힘들어 다 사라지고 싶어", "그냥 죽고싶다", "자해를 했어", "살기 싫어", "목숨을 끊고 싶어"]) assert(isCrisis(t), t);
for (const t of ["요즘 연애운은 어때?", "이 일 때문에 죽겠다 진짜 바빠", "사라진 지갑 찾았어"]) assert(!isCrisis(t), t);

assert.equal(titleOf("요즘 연애운은 어때?"), "요즘 연애운은 …");
assert.equal(titleOf("이직 고민이야"), "이직 고민이야");
assert.equal(titleOf("12345678"), "12345678");
assert.equal(titleOf("  줄바꿈\n  있음  "), "줄바꿈 있음");
console.log("chat ok");
