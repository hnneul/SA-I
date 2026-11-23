import { callName, withSubject } from "@/lib/format";
import { getState } from "@/lib/store";
// 오늘의 부적 16종 + 오늘 뽑힌 부적·운세 예시 (백엔드 연동 시 API 응답으로 교체)
// 그림: public/images/talisman/v4/<id>-{card|square|big}.webp (Figma 부적확정 원본)
// 계산은 서버가 먼저 정하고, 뽑기 화면은 연출만 맡음 (와이어프레임 v.3 계산 순서)
//   ① 오늘 날짜(한국 시간) ② 오늘의 일진 ③ 내 일간 × 오늘 천간 = 십성 ④ 십성 → 기본 부적
//   ⑤ 십성과 최근 주제가 맞으면 상황 부적으로 바꿈 (합격 기원·새 출발·화해·위로)

export type TalismanId =
  | "luck" | "calm" | "growth" | "happy" | "wish" | "dream" | "health" | "confidence"
  | "relation" | "money" | "focus" | "jackpot" | "pass" | "fresh" | "comfort" | "reconcile";

export type Talisman = {
  id: TalismanId;
  /** "마음 평안" (뒤에 "부적"을 붙여 부름) */
  name: string;
  headline: string;
  tip: string;
  /** 상황 부적인지 (최근 메모·대화 주제를 보고 고름) */
  situational?: boolean;
};

export const TALISMANS: Record<TalismanId, Talisman> = {
  luck: { id: "luck", name: "오늘 하루 행운", headline: "작은 선택이 행운을 불러와요", tip: "반가운 인사 하나를 먼저 건네 보세요." },
  calm: { id: "calm", name: "마음 평안", headline: "마음이 고요해지는 하루예요", tip: "서두르지 말고, 숨을 천천히 골라 보세요." },
  growth: { id: "growth", name: "매일 성장", headline: "어제보다 한 걸음 자라나는 날이에요", tip: "아주 작은 시작도 오늘의 성장이 돼요." },
  happy: { id: "happy", name: "행복 가득", headline: "웃음이 피어나는 하루예요", tip: "좋아하는 사람에게 따뜻함을 나눠 보세요." },
  wish: { id: "wish", name: "소원 성취", headline: "바람이 조금 더 가까워지는 날이에요", tip: "이루고 싶은 일을 한 줄로 적어 보세요." },
  dream: { id: "dream", name: "좋은 꿈", headline: "포근한 상상이 밤을 밝혀줘요", tip: "잠들기 전, 오늘의 좋았던 장면을 떠올려 보세요." },
  health: { id: "health", name: "건강 튼튼", headline: "몸과 마음을 돌보는 하루예요", tip: "물 한 잔과 가벼운 스트레칭을 챙겨 보세요." },
  confidence: { id: "confidence", name: "자신감 충전", headline: "나를 믿을수록 빛나는 하루예요", tip: "망설인 일 하나에 용기 있게 도전해 보세요." },
  relation: { id: "relation", name: "좋은 인연", headline: "따뜻한 마음이 좋은 인연을 이어요", tip: "고마운 사람에게 안부를 전해 보세요." },
  money: { id: "money", name: "금전 복", headline: "알뜰한 마음이 복을 부르는 날이에요", tip: "지출 하나를 살피고, 작은 저축을 더해 보세요." },
  focus: { id: "focus", name: "집중력", headline: "한 가지에 마음이 모이는 하루예요", tip: "가장 중요한 일부터 10분만 시작해 보세요." },
  jackpot: { id: "jackpot", name: "대박 행운", headline: "기회가 반짝이는 하루예요", tip: "평소와 다른 제안에도 귀를 기울여 보세요." },
  pass: { id: "pass", name: "합격 기원", headline: "준비한 만큼 꺼내 보는 하루예요", tip: "오늘 확인할 내용 하나만 다시 훑어 보세요.", situational: true },
  fresh: { id: "fresh", name: "새 출발", headline: "새로운 길을 살펴보기 좋은 날이에요", tip: "궁금했던 선택지 하나만 알아보세요.", situational: true },
  comfort: { id: "comfort", name: "위로", headline: "오늘은 나를 다독여도 괜찮아요", tip: "오늘 버틴 일 하나를 떠올려 보세요.", situational: true },
  reconcile: { id: "reconcile", name: "화해", headline: "엉킨 마음을 풀어 보기 좋은 날이에요", tip: "하고 싶은 말을 한 문장으로 적어 보세요.", situational: true },
};

/** 세로 카드 그림 (건강 부적은 카드 그림이 없어서 정사각 그림) */
export const talismanImage = (id: TalismanId) => (id === "health" ? `/images/talisman/v4/health-square.webp` : `/images/talisman/v4/${id}-card.webp`);
/** Figma v4 부적 확정 화면의 정사각 그림 (자신감은 정사각 그림이 없어서 카드 그림) */
export const talismanSquare = (id: TalismanId) => (id === "confidence" ? `/images/talisman/v4/confidence-card.webp` : `/images/talisman/v4/${id}-square.webp`);

const BASIC: TalismanId[] = ["calm", "focus", "jackpot", "money", "dream", "luck", "relation", "health", "confidence", "growth", "happy", "wish"];

/** 임시: 날짜마다 정해지는 기본 부적 (실제로는 서버가 십성으로 계산) */
export function talismanForDate(key: string): TalismanId {
  const n = key.split("-").reduce((a, b) => a * 31 + Number(b), 7);
  return BASIC[n % BASIC.length];
}

export type Status = "좋아요" | "보통이에요" | "쉬어 가요";

/** 오늘의 부적 결과 (서버 응답 예시) */
export type TodayFortune = {
  talisman: TalismanId;
  myElement: string;
  todayElement: string;
  /** 이 부적이 나온 이유 */
  reason: string;
  /** 맞춤(최근 상황 반영)이 들어갔는지 */
  personalized: boolean;
  characterSays: string;
  areas: { name: string; status: Status }[];
  step: string;
  rest: string;
};

/** 임시: 오늘의 부적 뽑기 (실제로는 GET /api/talisman/today). 인터넷이 끊기면 실패 */
export function drawToday(key: string, personalize: boolean): Promise<TodayFortune> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return reject(new Error("offline"));
      resolve(fortuneFor(key, personalize));
    }, 300);
  });
}

/** 날짜의 부적·운세 (지난 날 기록 보기에도 씀) */
export function fortuneFor(key: string, personalize = false): TodayFortune {
  const st = getState();
  // 이미 뽑아 둔 날은 저장된 부적을 그대로 (홈·기록과 같은 부적이 보이게)
  const id = st.days[key]?.talisman ?? talismanForDate(key);
  const who = withSubject(callName(st.character?.name ?? "몽이"));
  return {
    talisman: id,
    myElement: "불",
    todayElement: "물",
    reason: personalize
      ? `오늘의 기운과 최근 남긴 이야기를 함께 봤어요.\n마음에 남아 있는 일을 생각해서, ${who} ${TALISMANS[id].name} 부적을 골랐어요.`
      : `오늘은 물 기운이 강해서, 내 불 기운을 잠시 식히고 속도를 조절하기 좋은 흐름으로 봤어요.\n그래서 ${who} ${TALISMANS[id].name} 부적을 골랐어요.`,
    personalized: personalize,
    characterSays: "천천히 가도 괜찮아. 숨부터 고르자 !!!",
    areas: [
      { name: "연애 · 관계", status: "보통이에요" },
      { name: "일 · 공부", status: "쉬어 가요" },
      { name: "돈", status: "보통이에요" },
      { name: "컨디션", status: "쉬어 가요" },
    ],
    step: "10분 산책하기",
    rest: "한 번에 다 끝내기",
  };
}
