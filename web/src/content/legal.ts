// 약관 및 정책 문서 (마이 › 약관 및 정책, 회원가입 동의의 "보기")
// ⚠️ 법무 검토 전 초안. [대괄호] 부분은 팀이 실제 값으로 채워야 함 (화면에서 노란색으로 보임)
// 근거: 개인정보 보호법 제15·17·22·22조의2·28조의8·30·31·35~37조, 같은 법 시행령 제31조,
//       개인정보보호위원회 「개인정보 처리방침 작성지침」(생성형 AI 부록 포함)

export type LegalBlock = { p: string } | { list: string[] } | { table: { head: string[]; rows: string[][] } };

export type LegalSection = { h: string; body: LegalBlock[] };

export type LegalDoc = {
  title: string;
  /** 시행일 (팀이 정해서 바꾸기) */
  effective: string;
  intro?: string;
  sections: LegalSection[];
};

const SERVICE_NAME = "SA:I(사이)";
const OPERATOR = "[운영자: 팀 이름 또는 대표자 이름]";
const CONTACT = "[문의 이메일]";
const EFFECTIVE = "[2026년 00월 00일]";

/** 개인정보 보호책임자 (법 제31조) — 팀에서 한 명 정해서 채우기 */
export const DPO = { name: "[이름]", role: "[역할, 예: 팀장]", email: "[이메일]" };

export const LEGAL: Record<"service" | "privacy" | "collect" | "marketing", LegalDoc> = {
  service: {
    title: "서비스 이용약관",
    effective: EFFECTIVE,
    sections: [
      {
        h: "제1조 (목적)",
        body: [
          {
            p: `이 약관은 ${OPERATOR}(이하 "운영자")가 제공하는 ${SERVICE_NAME} 서비스(이하 "서비스")를 이용할 때 운영자와 회원 사이의 권리, 의무, 책임을 정합니다.`,
          },
        ],
      },
      {
        h: "제2조 (용어)",
        body: [
          {
            list: [
              "회원: 이 약관에 동의하고 가입해 서비스를 이용하는 사람",
              "사주 정보: 회원이 입력한 생년월일, 태어난 시간, 태어난 곳, 성별 등 사주 풀이에 쓰는 정보",
              "콘텐츠: 서비스가 보여 주는 사주 풀이, 캐릭터, 오늘의 부적, AI 대화 답변 등",
              "기록: 회원이 남긴 오늘의 조각(기분·메모), 대화 내용, 부적 저장 기록",
            ],
          },
        ],
      },
      {
        h: "제3조 (약관의 게시와 변경)",
        body: [
          { p: "운영자는 이 약관을 서비스 안 [마이 › 약관 및 정책]에 게시합니다." },
          { p: "약관을 바꿀 때는 바뀌는 내용과 시행일을 시행 7일 전부터 알립니다. 회원에게 불리한 변경은 30일 전부터 알립니다." },
          { p: "회원이 바뀐 약관에 동의하지 않으면 탈퇴할 수 있습니다." },
        ],
      },
      {
        h: "제4조 (회원가입)",
        body: [
          { p: "이용약관과 개인정보 수집·이용에 동의하고 가입 절차를 마치면 회원이 됩니다." },
          { p: "만 14세 미만은 가입할 수 없습니다. 다른 사람의 정보로 가입하면 이용을 제한할 수 있습니다." },
        ],
      },
      {
        h: "제5조 (서비스 내용)",
        body: [
          {
            list: [
              "사주 정보로 만든 캐릭터와 사주 맵",
              "하루 한 번 오늘의 부적과 나의 은하계 기록",
              "AI 캐릭터와의 대화와 대화 기록 보관",
              "알림 등 그 밖에 운영자가 정하는 기능",
            ],
          },
          { p: "서비스는 무료입니다. 운영 사정에 따라 기능을 바꾸거나 멈출 수 있고, 중요한 변경은 미리 알립니다." },
        ],
      },
      {
        h: "제6조 (사주 풀이와 AI 답변의 성격)",
        body: [
          {
            p: "사주 풀이, 오늘의 부적, AI 대화 답변은 재미와 자기 이해를 돕는 참고 정보입니다. 의료, 법률, 금융, 심리 상담 등 전문적인 판단을 대신하지 않습니다.",
          },
          { p: "AI 답변은 틀리거나 적절하지 않을 수 있습니다. 중요한 결정은 회원 스스로 판단해 주세요. 부적절한 답변은 [마이 › 의견 보내기]로 알려 주세요." },
        ],
      },
      {
        h: "제7조 (회원의 의무)",
        body: [
          {
            list: [
              "다른 사람의 개인정보나 계정을 쓰지 않습니다.",
              "서비스를 해킹하거나 비정상적인 방법으로 이용하지 않습니다.",
              "AI 대화에 법에 어긋나거나 다른 사람을 해치는 내용을 입력하지 않습니다.",
              "비밀번호는 회원이 직접 관리합니다.",
            ],
          },
        ],
      },
      {
        h: "제8조 (콘텐츠의 권리)",
        body: [
          { p: "서비스 화면, 캐릭터, 부적 그림 등 콘텐츠의 저작권은 운영자 또는 원저작자에게 있습니다. 개인적인 이용 외에 복제, 배포, 판매할 수 없습니다." },
          { p: "회원이 남긴 기록의 권리는 회원에게 있습니다." },
        ],
      },
      {
        h: "제9조 (탈퇴와 이용 제한)",
        body: [
          { p: "회원은 언제든 [마이 › 계정 › 회원 탈퇴]에서 탈퇴할 수 있습니다. 탈퇴하면 사주 정보, 캐릭터, 기록, 대화 내용이 지워지고 되돌릴 수 없습니다." },
          { p: "제7조를 어기면 운영자는 이용을 제한하거나 회원 자격을 없앨 수 있습니다." },
        ],
      },
      {
        h: "제10조 (책임의 제한)",
        body: [
          { p: "천재지변, 통신 장애 등 운영자가 막을 수 없는 이유로 서비스를 제공하지 못한 경우 책임을 지지 않습니다." },
          { p: "회원이 사주 풀이나 AI 답변을 참고해 내린 결정의 결과는 회원에게 있습니다. 다만 운영자의 고의나 중대한 과실로 생긴 손해는 예외입니다." },
        ],
      },
      {
        h: "제11조 (분쟁 해결)",
        body: [{ p: `서비스 이용에 관한 문의와 불만은 ${CONTACT}로 받습니다. 분쟁이 생기면 대한민국 법을 따르고, 관할 법원은 민사소송법에 따릅니다.` }],
      },
      { h: "부칙", body: [{ p: `이 약관은 ${EFFECTIVE}부터 시행합니다.` }] },
    ],
  },

  privacy: {
    title: "개인정보 처리방침",
    effective: EFFECTIVE,
    intro: `${OPERATOR}(이하 "운영자")는 개인정보 보호법에 따라 회원의 개인정보를 보호하고, 관련 고충을 빠르게 처리하기 위해 이 처리방침을 둡니다.`,
    sections: [
      {
        h: "1. 처리하는 개인정보와 목적",
        body: [
          {
            table: {
              head: ["구분", "항목", "목적"],
              rows: [
                ["회원가입 (필수)", "이름, 이메일, 비밀번호(암호화 저장)", "회원 확인, 로그인, 공지 전달"],
                ["사주 풀이 (필수)", "생년월일, 양력·음력, 태어난 시간(모르면 생략), 태어난 곳, 성별, 사주 경험", "사주 계산, 캐릭터·사주 맵·오늘의 부적 제공"],
                [
                  "서비스 이용 중",
                  "캐릭터 이름, 부적 기록, 오늘의 조각(기분·메모), AI 대화 내용, 대화 폴더·제목, 알림 설정",
                  "기록 보관과 보여 주기, AI 답변 만들기",
                ],
                ["맞춤 부적 (선택)", "메모와 대화의 주제", "켰을 때만 부적을 고를 때 참고 (원문은 보여 주지 않음)"],
                ["의견 보내기 (선택)", "의견 내용, 답변 받을 이메일", "문의 답변, 서비스 개선"],
                ["이벤트·소식 (선택)", "이메일", "이벤트와 새 기능 안내"],
                ["자동 수집", "접속 기록, 기기·브라우저 정보, 로그인 상태 정보(쿠키)", "로그인 유지, 오류 확인, 부정 이용 방지"],
              ],
            },
          },
          {
            p: "민감정보와 주민등록번호는 받지 않습니다. 다만 AI 대화에 회원이 직접 건강, 종교 등 민감한 내용을 적을 수 있으니, 꼭 필요한 것만 입력해 주세요.",
          },
        ],
      },
      {
        h: "2. 보유 기간과 파기",
        body: [
          { p: "회원의 개인정보는 탈퇴할 때까지 보관하고, 탈퇴하면 바로 파기합니다." },
          { p: "법에 따라 보관해야 하는 정보는 그 기간 동안만 따로 보관합니다. (예: 접속 기록 3개월, 통신비밀보호법)" },
          { p: "전자 파일은 복구할 수 없는 방법으로 지우고, 종이 문서는 분쇄하거나 태웁니다." },
        ],
      },
      {
        h: "3. 다른 곳에 제공",
        body: [{ p: "회원의 개인정보를 다른 사람이나 회사에 제공하지 않습니다. 법령에 따라 수사기관이 요청하는 경우 등은 예외입니다." }],
      },
      {
        h: "4. 처리 위탁",
        body: [
          {
            table: {
              head: ["맡기는 곳", "맡기는 일"],
              rows: [
                ["Supabase, Inc.", "회원 인증(로그인), 데이터 저장"],
                ["OpenAI, L.L.C.", "AI 대화 답변, 오늘의 부적 이유 문장 만들기"],
                ["[호스팅 업체, 예: Vercel Inc.]", "서비스 서버 운영"],
              ],
            },
          },
          { p: "맡긴 곳이 개인정보를 안전하게 처리하는지 계약과 점검으로 관리합니다." },
        ],
      },
      {
        h: "5. 국외 이전",
        body: [
          { p: "위탁한 일 가운데 일부는 해외 서버에서 처리됩니다. 이전을 원하지 않으면 가입하지 않거나 탈퇴할 수 있지만, 그러면 서비스를 쓸 수 없습니다." },
          {
            table: {
              head: ["받는 곳 (나라)", "항목", "시기·방법", "보유 기간"],
              rows: [
                [
                  "OpenAI, L.L.C. (미국)",
                  "AI 대화에 입력한 내용, 답변에 필요한 사주 요약",
                  "대화할 때마다 암호화 통신으로 전송",
                  "[OpenAI API 정책 확인 후 기재]",
                ],
                ["Supabase, Inc. ([서버 지역 확인, 예: 미국/싱가포르/한국])", "1번의 회원·사주·기록 정보", "가입·이용 시 암호화 통신으로 저장", "탈퇴 시까지"],
              ],
            },
          },
          { p: "AI 업체는 회원이 입력한 내용을 AI 학습에 쓰지 않도록 설정해 이용합니다. [실제 설정 확인 필요]" },
        ],
      },
      {
        h: "6. 회원의 권리와 행사 방법",
        body: [
          { p: "회원은 언제든 자기 개인정보를 보거나, 고치거나, 지우거나, 처리를 멈춰 달라고 요구할 수 있고, 동의를 철회할 수 있습니다." },
          {
            list: [
              "보기·고치기: 마이 › 프로필, 내 사주 정보, 계정",
              "기록 지우기: 대화 기록의 ··· › 대화 삭제",
              "맞춤 부적·알림 끄기: 마이 › 알림",
              "탈퇴(전부 지우기): 마이 › 계정 › 회원 탈퇴",
              `그 밖의 요구: ${DPO.email} 로 보내 주시면 10일 안에 처리합니다.`,
            ],
          },
          { p: "법정대리인이나 위임받은 사람도 대신 요구할 수 있습니다." },
        ],
      },
      {
        h: "7. 만 14세 미만 아동",
        body: [
          {
            p: "만 14세 미만은 가입할 수 없습니다. 가입할 때 만 14세 이상인지 확인하고, 사주 정보의 생년월일로 다시 확인합니다. 만 14세 미만의 정보가 수집된 것을 알게 되면 바로 파기합니다.",
          },
        ],
      },
      {
        h: "8. 안전하게 지키는 방법",
        body: [
          {
            list: [
              "비밀번호는 복구할 수 없게 암호화해 저장",
              "모든 통신은 암호화(HTTPS)",
              "개인정보에 접근할 수 있는 사람을 최소한으로 제한하고 접속 기록 보관",
              "보안 업데이트 적용",
            ],
          },
        ],
      },
      {
        h: "9. 쿠키와 자동 수집",
        body: [
          { p: "로그인 상태를 유지하려고 쿠키와 브라우저 저장소를 씁니다. 광고용 추적은 하지 않습니다." },
          {
            p: "브라우저 설정에서 쿠키를 막을 수 있지만, 그러면 로그인이 유지되지 않습니다. (크롬: 설정 › 개인정보 및 보안 › 서드 파티 쿠키 / 사파리: 설정 › 개인정보 보호)",
          },
        ],
      },
      {
        h: "10. AI 대화",
        body: [
          { p: "대화에 입력한 글은 답변을 만들고 대화 기록을 보여 주는 데 씁니다. 대화 기록은 회원이 지우거나 탈퇴할 때까지 보관합니다." },
          { p: "입력한 글은 AI 모델 학습에 쓰지 않습니다. [팀 결정 필요 — 학습에 쓴다면 거부 방법을 여기에 적어야 함]" },
          { p: "AI의 답변이 부적절하다면 마이 › 의견 보내기로 신고해 주세요." },
        ],
      },
      {
        h: "11. 개인정보 보호책임자",
        body: [
          {
            table: {
              head: ["구분", "내용"],
              rows: [
                ["이름", DPO.name],
                ["역할", DPO.role],
                ["연락처", DPO.email],
              ],
            },
          },
          { p: "개인정보 관련 문의, 불만, 피해 구제는 위 연락처로 보내 주세요." },
        ],
      },
      {
        h: "12. 권익 침해 구제",
        body: [
          {
            list: [
              "개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)",
              "개인정보침해신고센터: 국번 없이 118 (privacy.kisa.or.kr)",
              "대검찰청: 국번 없이 1301 (www.spo.go.kr)",
              "경찰청: 국번 없이 182 (ecrm.police.go.kr)",
            ],
          },
        ],
      },
      { h: "13. 처리방침 변경", body: [{ p: `이 처리방침은 ${EFFECTIVE}부터 적용합니다. 바뀌면 시행 7일 전부터 서비스 안에서 알립니다.` }] },
    ],
  },

  collect: {
    title: "개인정보 수집·이용 동의",
    effective: EFFECTIVE,
    intro: "SA:I 가입과 사주 풀이를 위해 아래 정보를 모아요.",
    sections: [
      {
        h: "모으는 항목과 목적",
        body: [
          {
            table: {
              head: ["항목", "목적"],
              rows: [
                ["이름, 이메일, 비밀번호", "회원 확인과 로그인"],
                ["생년월일, 양력·음력, 태어난 시간, 태어난 곳, 성별, 사주 경험", "사주 계산, 캐릭터·사주 맵·오늘의 부적"],
                ["부적 기록, 오늘의 조각, AI 대화 내용", "기록 보관과 AI 답변"],
              ],
            },
          },
        ],
      },
      { h: "보관 기간", body: [{ p: "탈퇴할 때까지. 법에 따라 보관해야 하는 정보는 그 기간 동안만." }] },
      { h: "동의를 거부할 권리", body: [{ p: "동의하지 않을 수 있어요. 다만 이 정보 없이는 사주 풀이를 할 수 없어서 가입할 수 없어요." }] },
    ],
  },

  marketing: {
    title: "이벤트·소식 받기 (선택)",
    effective: EFFECTIVE,
    sections: [
      { h: "받는 내용", body: [{ p: "이벤트, 새 기능, 서비스 소식" }] },
      { h: "쓰는 정보", body: [{ p: "이메일, 앱 알림 설정" }] },
      { h: "보관 기간", body: [{ p: "동의를 철회하거나 탈퇴할 때까지" }] },
      { h: "동의를 거부할 권리", body: [{ p: "동의하지 않아도 서비스를 모두 쓸 수 있어요. 마이 › 알림에서 언제든 끌 수 있어요." }] },
    ],
  },
};

/** 오픈소스 라이선스 — 사용자 화면(브라우저)으로 전달되는 코드와 글꼴만 (package-lock.json 기준) */
export const OSS: { name: string; version: string; license: string; copyright: string; url: string }[] = [
  {
    name: "React",
    version: "19.3.1",
    license: "MIT",
    copyright: "Copyright (c) Meta Platforms, Inc. and affiliates.",
    url: "https://github.com/facebook/react",
  },
  {
    name: "React DOM",
    version: "19.3.1",
    license: "MIT",
    copyright: "Copyright (c) Meta Platforms, Inc. and affiliates.",
    url: "https://github.com/facebook/react",
  },
  {
    name: "scheduler",
    version: "0.28.0",
    license: "MIT",
    copyright: "Copyright (c) Meta Platforms, Inc. and affiliates.",
    url: "https://github.com/facebook/react",
  },
  { name: "Next.js", version: "15.5.29", license: "MIT", copyright: "Copyright (c) Vercel, Inc.", url: "https://github.com/vercel/next.js" },
  { name: "styled-jsx", version: "5.1.6", license: "MIT", copyright: "Copyright (c) Vercel, Inc.", url: "https://github.com/vercel/styled-jsx" },
  { name: "@swc/helpers", version: "0.5.15", license: "Apache-2.0", copyright: "Copyright (c) SWC contributors", url: "https://github.com/swc-project/swc" },
  {
    name: "Supabase JS (supabase-js, auth-js, postgrest-js, realtime-js, storage-js, functions-js)",
    version: "2.119.0",
    license: "MIT",
    copyright: "Copyright (c) Supabase",
    url: "https://github.com/supabase/supabase-js",
  },
  { name: "@supabase/ssr", version: "0.12.7", license: "MIT", copyright: "Copyright (c) Supabase", url: "https://github.com/supabase/ssr" },
  {
    name: "cookie",
    version: "1.1.1",
    license: "MIT",
    copyright: "Copyright (c) Roman Shtylman, Douglas Christopher Wilson",
    url: "https://github.com/jshttp/cookie",
  },
  { name: "tslib", version: "2.8.1", license: "0BSD", copyright: "Copyright (c) Microsoft Corporation.", url: "https://github.com/microsoft/tslib" },
  {
    name: "Rive (@rive-app/react-canvas, @rive-app/canvas)",
    version: "4.38.1 / 2.49.2",
    license: "MIT",
    copyright: "Copyright (c) Rive",
    url: "https://github.com/rive-app/rive-react",
  },
  {
    name: "Pretendard (글꼴)",
    version: "1.3.9",
    license: "SIL Open Font License 1.1",
    copyright: "Copyright (c) 2021, Kil Hyung-jin, with Reserved Font Name Pretendard.",
    url: "https://github.com/orioncactus/pretendard",
  },
];

export const LICENSE_TEXT: Record<string, string> = {
  MIT: `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`,
  "0BSD": `Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.`,
  "Apache-2.0": `Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.`,
  "SIL Open Font License 1.1": `This Font Software is licensed under the SIL Open Font License, Version 1.1. The font may be used, studied, modified and redistributed freely, including bundled with software, but may not be sold by itself. Full text: https://openfontlicense.org`,
};
