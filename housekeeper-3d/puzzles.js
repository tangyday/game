export const rooms=[
  "침실",
  "주방",
  "거실",
  "현관"
];
export const clues={
  "schedule": {
    "label": "출근 메모",
    "title": "오늘의 출근 시간",
    "icon": "🗓️",
    "room": 0,
    "text": "집사의 첫 일정은 <b>오전 9시</b>. 준비에는 60분, 이동에는 50분이 걸린다. 늦지 않으려면 몇 시에 일어나야 할까?"
  },
  "phone": {
    "label": "충전 중인 휴대폰",
    "title": "집사의 아침 메모",
    "icon": "📱",
    "room": 0,
    "text": "휴대폰 메모에는 이렇게 적혀 있다.<br><b>“알람이 울리면 커튼을 열고, 그다음 깨워 줘.”</b>"
  },
  "card": {
    "label": "레시피 카드",
    "title": "집사의 취향",
    "icon": "📝",
    "room": 1,
    "text": "집사의 레시피는 <b>원두 2스푼 · 뜨거운 물 3번 · 우유는 넣지 않기</b>. 나나가 꼭 기억해야 할 숫자는 두 개다."
  },
  "coco": {
    "label": "문 뒤의 코코",
    "title": "조용한 참관자 코코",
    "icon": "🐱",
    "room": 1,
    "text": "코코가 문 뒤에서 파란 눈을 반짝이며 나나의 커피 만들기를 지켜보고 있다.<br><b>“순서만 잘 지키면 완벽할 거야.”</b>"
  },
  "kettleNote": {
    "label": "나나의 주전자",
    "title": "커피 순서 메모",
    "icon": "🫖",
    "room": 1,
    "text": "주전자 손잡이에 작은 메모가 매달려 있다.<br><b>“원두를 갈아 드리퍼에 담고, 물을 부은 다음 잔에 옮기기.”</b>"
  },
  "basket": {
    "label": "세탁 바구니",
    "title": "양말 분류표",
    "icon": "🧺",
    "room": 2,
    "text": "양말 분류표가 붙어 있다.<br><b>1번 검정 · 2번 파란 줄무늬 · 3번 분홍 · 4번 초록 줄무늬</b><br>집사의 출근용 양말은 파란 줄무늬다."
  },
  "coco2": {
    "label": "소파 위 코코",
    "title": "코코는 알고 있다",
    "icon": "💙",
    "room": 2,
    "text": "코코가 소파 아래를 가만히 내려다보고 있다. 회색 이마 무늬와 파란 눈이 아침 햇살에 또렷하다.<br><b>아무래도 중요한 힌트 같다!</b>"
  },
  "vacuumNote": {
    "label": "로봇청소기",
    "title": "수색 경로 기록",
    "icon": "🤖",
    "room": 2,
    "text": "로봇청소기에 오늘 아침의 이동 기록이 남아 있다.<br><b>“세탁 바구니 확인 → 소파 아래 수색 → 로봇청소기 주변 확인”</b>"
  },
  "checklist": {
    "label": "현관 체크리스트",
    "title": "준비물 번호",
    "icon": "✅",
    "room": 3,
    "text": "현관 체크리스트를 확인하자.<br><b>열쇠 1 · 도시락 2 · 가방 3 · 교통카드 4</b><br>집사의 메모에는 <b>가방 → 열쇠 → 교통카드 → 도시락</b> 순서로 적혀 있다."
  },
  "coco3": {
    "label": "배웅하는 코코",
    "title": "코코의 아침 인사",
    "icon": "🐱",
    "room": 3,
    "text": "코코가 거실 쪽에서 살짝 고개를 내밀었다.<br><b>“나나야, 마지막까지 잘 부탁해!”</b>"
  },
  "shoeNote": {
    "label": "신발장 메모",
    "title": "출근 순서 메모",
    "icon": "👞",
    "room": 3,
    "text": "신발장에 집사의 메모가 붙어 있다.<br><b>“도시락은 가방 안에 먼저! 가방을 멘 다음 신발을 신고, 현관문은 마지막에 열기.”</b>"
  }
};
export const puzzles=[
  {
    "label": "알람 시계",
    "title": "기상 시간 입력",
    "icon": "⏰",
    "room": 0,
    "id": 0,
    "key": "alarm",
    "type": "code",
    "prompt": "번호를 입력해 봐.",
    "clueHtml": "<p>9시 출근에서 준비 60분과 이동 50분을 거꾸로 계산해 네 자리 시간을 입력하자.</p>",
    "note": "정답! 오전 7시 10분. 나나가 알람을 조용히 껐다.",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [],
    "answer": "0710",
    "digits": 4
  },
  {
    "label": "잠든 집사",
    "title": "집사 깨우기",
    "icon": "🐾",
    "room": 0,
    "id": 1,
    "key": "wake",
    "type": "sequence",
    "prompt": "올바른 순서대로 하나씩 골라 봐.",
    "clueHtml": "<p>집사를 기분 좋게 깨우는 순서를 골라 보자!</p>",
    "note": "알람 끄기 → 커튼 열기 → 앞발로 톡톡! 집사가 드디어 눈을 떴다.",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [
      0
    ],
    "options": [
      {
        "id": "2",
        "label": "🐾 앞발로 톡톡"
      },
      {
        "id": "0",
        "label": "⏰ 알람 끄기"
      },
      {
        "id": "1",
        "label": "🪟 커튼 열기"
      }
    ],
    "solution": [
      "0",
      "1",
      "2"
    ],
    "limit": 3
  },
  {
    "label": "원두 통",
    "title": "레시피 잠금 번호",
    "icon": "🫘",
    "room": 1,
    "id": 2,
    "key": "recipeCode",
    "type": "code",
    "prompt": "번호를 입력해 봐.",
    "clueHtml": "<p>원두 스푼 수와 물을 붓는 횟수를 순서대로 이어 붙여 두 자리 번호를 입력하자.</p>",
    "note": "정답! 원두 2스푼, 물 3번. 집사의 취향을 정확히 찾았다.",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [],
    "answer": "23",
    "digits": 2
  },
  {
    "label": "커피 드리퍼",
    "title": "커피 내리기",
    "icon": "☕",
    "room": 1,
    "id": 3,
    "key": "brew",
    "type": "sequence",
    "prompt": "올바른 순서대로 하나씩 골라 봐.",
    "clueHtml": "<p>집사의 커피가 맛있게 완성되도록 올바른 순서로 눌러 보자!</p>",
    "note": "원두 갈기 → 드리퍼 → 물 붓기 → 잔에 옮기기. 향긋한 커피 완성!",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [
      2
    ],
    "options": [
      {
        "id": "2",
        "label": "💧 물 붓기"
      },
      {
        "id": "3",
        "label": "☕ 잔에 옮기기"
      },
      {
        "id": "0",
        "label": "🫘 원두 갈기"
      },
      {
        "id": "1",
        "label": "🔻 드리퍼에 담기"
      }
    ],
    "solution": [
      "0",
      "1",
      "2",
      "3"
    ],
    "limit": 4
  },
  {
    "label": "보이는 양말",
    "title": "출근용 양말 번호",
    "icon": "🧦",
    "room": 2,
    "id": 4,
    "key": "sockCode",
    "type": "code",
    "prompt": "번호를 입력해 봐.",
    "clueHtml": "<p>집사가 찾는 파란 줄무늬 양말의 번호를 입력하자.</p>",
    "note": "정답! 2번 파란 줄무늬 양말이 집사의 출근용이다.",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [],
    "answer": "2",
    "digits": 1
  },
  {
    "label": "소파 아래",
    "title": "양말 수색 순서",
    "icon": "🔎",
    "room": 2,
    "id": 5,
    "key": "search",
    "type": "sequence",
    "prompt": "올바른 순서대로 하나씩 골라 봐.",
    "clueHtml": "<p>나나가 놓치지 않고 양말을 찾도록 수색 순서를 정해 보자!</p>",
    "note": "바구니 → 소파 아래 → 청소기 주변. 소파 밑에서 잃어버린 짝을 찾았다!",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [
      4
    ],
    "options": [
      {
        "id": "1",
        "label": "🛋️ 소파 아래"
      },
      {
        "id": "2",
        "label": "🤖 청소기 주변"
      },
      {
        "id": "0",
        "label": "🧺 바구니 확인"
      }
    ],
    "solution": [
      "0",
      "1",
      "2"
    ],
    "limit": 3
  },
  {
    "label": "출근 가방",
    "title": "가방 잠금 번호",
    "icon": "👜",
    "room": 3,
    "id": 6,
    "key": "bagCode",
    "type": "code",
    "prompt": "번호를 입력해 봐.",
    "clueHtml": "<p>집사의 메모 순서대로 준비물 번호를 이어 붙여 네 자리 암호를 입력하자.</p>",
    "note": "정답! 가방, 열쇠, 교통카드, 도시락이 모두 챙겨졌다.",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [],
    "answer": "3142",
    "digits": 4
  },
  {
    "label": "출근 순서",
    "title": "출근시키기",
    "icon": "🚪",
    "room": 3,
    "id": 7,
    "key": "leave",
    "type": "sequence",
    "prompt": "올바른 순서대로 하나씩 골라 봐.",
    "clueHtml": "<p>집사가 빠뜨린 것 없이 출근하도록 올바른 순서를 골라 보자!</p>",
    "note": "도시락 → 가방 → 신발 → 현관문. 집사가 빠뜨린 것 없이 제시간에 출근한다!",
    "feedback": "아직 맞지 않아. 근처 단서를 다시 살펴봐.",
    "requires": [
      6
    ],
    "options": [
      {
        "id": "3",
        "label": "🚪 문 열기"
      },
      {
        "id": "1",
        "label": "👜 가방 메기"
      },
      {
        "id": "0",
        "label": "🍱 도시락 넣기"
      },
      {
        "id": "2",
        "label": "👞 신발 신기"
      }
    ],
    "solution": [
      "0",
      "1",
      "2",
      "3"
    ],
    "limit": 4
  }
];
export const hints=[
  [
    "알람 옆 출근 메모를 찾아봐.",
    "오전 9시에서 110분을 빼야 해.",
    "07시 10분, 즉 0710이야."
  ],
  [
    "침대 옆 휴대폰에 부탁이 적혀 있어.",
    "소리부터 끄고 방을 밝게 해 줘.",
    "알람 끄기 → 커튼 열기 → 앞발로 톡톡."
  ],
  [
    "주방의 레시피 카드를 살펴봐.",
    "원두 스푼 수를 먼저, 물 붓는 횟수를 다음에 써.",
    "원두 2스푼, 물 3번이니까 23이야."
  ],
  [
    "주전자 손잡이 메모를 읽어 봐.",
    "원두는 간 뒤에 드리퍼에 담아.",
    "원두 갈기 → 드리퍼에 담기 → 물 붓기 → 잔에 옮기기."
  ],
  [
    "세탁 바구니의 분류표를 읽어 봐.",
    "필요한 건 파란 줄무늬 양말이야.",
    "파란 줄무늬는 2번이야."
  ],
  [
    "로봇청소기에 수색 경로가 남아 있어.",
    "바구니를 먼저, 청소기 주변은 마지막에 확인해.",
    "바구니 → 소파 아래 → 청소기 주변."
  ],
  [
    "현관 체크리스트에 번호와 순서가 모두 있어.",
    "가방 3, 열쇠 1, 교통카드 4, 도시락 2.",
    "순서대로 이어 붙이면 3142야."
  ],
  [
    "신발장 메모를 읽어 봐.",
    "도시락은 가방 안에 먼저 넣고, 문은 마지막에 열어.",
    "도시락 넣기 → 가방 메기 → 신발 신기 → 문 열기."
  ]
];
export const goals=[
  "알람을 끄고 집사를 부드럽게 깨우자!",
  "레시피를 확인해 집사의 커피를 완성하자!",
  "출근용 양말의 짝을 찾아 집사에게 가져다주자!",
  "가방 속 준비물과 행동 순서를 확인해 집사를 출근시키자!"
];
export const freshInput=i=>puzzles[i]?.type==='code'?'':[];
export function normalizeInput(i,v){
 const p=puzzles[i];
 if(p.type==='code')return typeof v==='string'?v.replace(/[^0-9]/g,'').slice(0,p.digits):'';
 return Array.isArray(v)?[...new Set(v.filter(k=>p.options.some(o=>o.id===k)))].slice(0,p.limit):[];
}
export const live=()=>'';
export function check(i,v,{done}){
 const p=puzzles[i];
 return !!p&&p.requires.every(k=>done[k])&&(p.type==='code'?v===p.answer:Array.isArray(v)&&v.length===p.solution.length&&p.solution.every((k,j)=>v[j]===k));
}
