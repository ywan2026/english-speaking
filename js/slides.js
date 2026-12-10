/*
 * 강의 슬라이드 데이터
 * ─────────────────────────────────────────────
 * 이 파일만 고치면 슬라이드 내용이 바뀝니다.
 * 슬라이드 하나 = 객체 하나. layout 값으로 모양이 정해져요.
 *
 *  cover     표지                 { title, subtitle, meta[] }
 *  agenda    시간표               { title, rows:[{time, num, title, mins, tag}] }
 *  section   섹션 시작            { num, title, subtitle, time, items[] }
 *  bullets   글머리표             { title, kicker, points[], note }
 *  cards     카드                 { title, kicker, cols, cards:[{icon, title, text}], note }
 *  table     표                   { title, kicker, head[], rows[][], note, compact }
 *  steps     단계                 { title, kicker, steps:[{title, text}], note }
 *  compare   좌우 비교            { title, kicker, left:{label, title, points[]}, right:{...}, note }
 *  prompt    프롬프트(복사 버튼)  { title, kicker, code, note }
 *  practice  실습                 { title, role, minutes, steps[], links:[{label,url}], tip }
 *  chat      채팅 활동            { title, question, hint }       → 강의자가 질문을 채팅에 고정할 수 있어요
 *  case      수업 사례(자리표시)  { title, kicker, caption, boxes:[{label, note}] }
 *  image     이미지               { title, kicker, src, caption }
 *  statement 큰 문장              { big, small }
 *  account   플랭스쿨 계정 배포    { title, text }
 *  break     휴식                 { minutes, text }
 *  end       마무리               { title, subtitle }
 *
 *  공통 옵션: part(1|2), sec(섹션 번호), chatPrompt(채팅에 고정할 질문)
 *  강조: **굵게**, ==형광펜==, `코드`
 */
window.SLIDES = [
  /* ───────────── 표지·안내 ───────────── */
  {
    layout: "cover",
    title: "AI·에듀테크와 함께하는\n영어 말하기 수업과 평가",
    subtitle: "AI와 교사 피드백을 결합한 말하기 수업·평가 설계",
    meta: ["2027. 1. 15.", "송례중학교 안용원"],
  },
  {
    layout: "profile",
    kicker: "강사 소개",
    name: "안용원",
    role: "서울 송례중학교 영어 교사",
    photo: "assets/profile.jpg",
    cvGroups: [
      { icon: "🎓", title: "학력", items: [
        ["2025~2026", "서울대학교 AI융합교육학과"],
      ] },
      { icon: "🏫", title: "선도학교 · 연구학교", items: [
        ["2026", "학교급 전환기 교육과정 선도학교 대표교원"],
        ["2024~2025", "디지털 기반 학생 맞춤교육 선도학교 대표교원"],
        ["2022~2023", "AI 연구학교 연구위원"],
      ] },
      { icon: "🏆", title: "표창", items: [
        ["2025", "올해의 수업 혁신 교사상 (교육부장관상)"],
        ["2024", "수업나눔 및 혁신 유공자 (서울특별시교육감상)"],
      ] },
      { icon: "🤝", title: "선도교사단 · 지원단 · 개발팀", items: [
        ["2023·25·26", "강동송파 AI 에듀테크 선도교사단"],
        ["2025~2026", "디벗 현장지원단 / 정책지원단"],
        ["2025~2026", "SEN스쿨 선도교사단"],
        ["2025", "인공지능 교육서비스 선도교사단"],
        ["2025", "인공지능 맞춤형 교수학습 플랫폼 선도교사단"],
        ["2024~2025", "마이크로러닝 콘텐츠 개발팀"],
      ] },
    ],
  },
  {
    layout: "agenda",
    title: "오늘의 3시간",
    parts: [
      { label: "1부", mins: 90, items: [
        { num: "01", title: "오프닝 · 아이스브레이킹" },
        { num: "02", title: "말하기 수업·평가의 실제와 AI 기반 수업·평가의 필요성" },
        { num: "03", title: "{{기능 1}} · 플랭스쿨로 대화문 연습 과제 만들기", tag: "학생 → 교사" },
        { num: "04", title: "{{기능 2}} · Google AI Studio TTS로 대화문 만들기", tag: "교사" },
      ] },
      { label: "휴식", mins: 10, rest: true },
      { label: "2부", mins: 80, items: [
        { num: "05", title: "{{기능 3}} · Snorkl로 루브릭 기반 말하기 수업·평가", tag: "학생 → 교사" },
        { num: "06", title: "{{기능 4}} · 패들렛 AI 음성으로 내 글 듣고 따라 읽기", tag: "학생" },
        { num: "07", title: "{{기능 5}} · 자라나톡으로 말하기 연습과 자동 피드백 받기", tag: "학생" },
        { num: "08", title: "마무리 · 내 수업에 써 볼 도구 고르기" },
      ] },
    ],
  },
  {
    layout: "cards",
    kicker: "시작하기 전에",
    title: "이 웹앱 사용법",
    cols: 4,
    cards: [
      { icon: "📡", title: "실시간 강의 ON", text: "켜 두면 강의자가 넘기는 대로 화면이 함께 넘어가요." },
      { icon: "🧭", title: "실시간 강의 OFF", text: "끄면 자유롭게 앞뒤로 이동할 수 있어요. 다시 켜면 강의 위치로 돌아와요." },
      { icon: "💬", title: "채팅", text: "오른쪽 채팅창이 오늘의 활동 공간이에요. 접었다 펼 수 있어요." },
      { icon: "📄", title: "PDF", text: "상단 메뉴에서 강의자료 전체를 A4 PDF로 저장할 수 있어요." },
    ],
    note: "실습 계정 배포와 활동 공유도 모두 이 웹앱 안에서 진행합니다.",
  },

  /* ───────────── 01 오프닝 ───────────── */
  {
    layout: "section", part: 1, sec: 1, num: "01",
    title: "오프닝",
    subtitle: "우리 교실의 말하기 수업·평가, 무엇이 어려운가요?",
  },
  {
    layout: "chat", part: 1, sec: 1,
    title: "아이스브레이킹",
    question: "선생님 교실에서 말하기 수업·평가가 어려운 이유는 무엇인가요?",
    hint: "오른쪽 채팅창에 한두 문장으로 남겨 주세요. 공감되는 답에는 👍를 눌러 주세요.",
    chatPrompt: "말하기 수업·평가가 어려운 이유는 무엇인가요? (한두 문장)",
  },
  {
    layout: "cards", part: 1, sec: 1,
    kicker: "함께 정리하기",
    title: "자주 나오는 고민들",
    cols: 3,
    enSub: true,
    cards: [
      { icon: "⏱️", title: "시간 (Student Talking Time)", text: "30명의 발화를 한 시간에 다 들을 수 없습니다." },
      { icon: "🧠", title: "암기 (Rote memorization)", text: "결국 대본을 외워서 말하는 평가가 됩니다." },
      { icon: "🔁", title: "피드백 (Corrective feedback)", text: "개별 피드백 없이 전체에게 한 번에 말해 주고 끝납니다." },
      { icon: "😶", title: "정의적 부담 (Affective filter)", text: "친구들 앞에서 말하기를 부끄러워하고 두려워합니다." },
      { icon: "⚖️", title: "공정성 (Scoring reliability)", text: "채점 기준이 명확하지 않게 느껴지고, 목소리 큰 학생이 좋은 점수를 받습니다." },
      { icon: "🧩", title: "수준 차 (Mixed-ability class)", text: "같은 과제가 누구에겐 쉽고 누구에겐 너무 어렵습니다." },
    ],
  },
  {
    layout: "chat", part: 1, sec: 1,
    title: "나만의 해결 방법",
    question: "이러한 고민들을 해결하기 위한\n나만의 방법이 있었다면 공유해 주세요!",
    hint: "채팅창에 남기면 모두가 함께 볼 수 있어요. 따라 해 보고 싶은 방법에는 👍를 눌러 주세요.",
    chatPrompt: "고민을 해결하기 위한 나만의 방법을 공유해 주세요!",
  },
  {
    layout: "bridge", part: 1, sec: 1,
    title: "그럼에도 불구하고",
    question: "이러한 어려움에도 불구하고\n말하기 수업이 필요한 이유는?",
    hint: "채팅창에 한 문장으로 남겨 주세요.",
    next: { num: "02", title: "말하기 수업·평가의 실제와 AI 기반 수업·평가의 필요성", text: "교육과정이 말하는 말하기, 그리고 AI가 함께할 수 있는 부분을 살펴봅니다." },
    chatPrompt: "어려움에도 불구하고 말하기 수업이 필요한 이유는? (한 문장)",
  },

  /* ───────────── 02 실제와 필요성 ───────────── */
  {
    layout: "section", part: 1, sec: 2, num: "02",
    title: "말하기 수업·평가의 실제와\nAI 기반 수업·평가의 필요성",
    items: ["교육과정: 성취기준과 루브릭", "수업·평가의 문제 상황", "AI 도구가 극복하는 지점"],
  },
  {
    layout: "dualtable", part: 1, sec: 2,
    kicker: "교육과정 ① 2022 개정 표현 영역 성취기준",
    title: "중학교와 고등학교, 무엇이 달라질까?",
    left: {
      label: "중학교 1~3학년",
      rows: [
        ["9영02-01", "연음이나 축약된 소리를 활용하여 단어, 어구, 문장을 말한다."],
        ["9영02-02", "대상이나 인물의 감정을 묘사한다."],
        ["9영02-03", "친숙한 주제에 관해 사실적 정보를 설명한다."],
        ["9영02-04", "친숙한 주제에 관해 경험이나 계획을 설명한다."],
        ["9영02-05", "친숙한 주제에 관해 일이나 사건의 논리적 관계를 설명한다."],
        ["9영02-06", "친숙한 주제에 관해 자신의 의견을 주장한다."],
        ["9영02-07", "친숙한 주제에 관해 듣거나 읽고 내용을 요약한다."],
        ["9영02-09", "적절한 매체를 활용하여 정보 윤리를 준수하며 말하거나 쓴다."],
        ["9영02-10", "적절한 전략을 활용하여 상황이나 목적에 맞게 말하거나 쓴다."],
        ["9영02-11", "상대방을 배려하는 태도로 말하거나 쓴다."],
      ],
    },
    right: {
      label: "고등학교 공통영어1",
      rows: [
        ["10공영1-02-01", "실물, 그림, 사진, 도표 등을 활용하여 내용을 설명한다."],
        ["10공영1-02-02", "사실적 정보나 지식을 말이나 글로 전달한다."],
        ["10공영1-02-03", "경험이나 계획 등을 말하거나 기술한다."],
        ["10공영1-02-04", "자신의 생각이나 의견, 감정, 감상 등을 표현한다."],
        ["10공영1-02-05", "듣거나 읽은 내용을 요약하여 말하거나 기술한다."],
        ["10공영1-02-06", "어휘나 표현을 점검하여 내용을 명확하게 전달한다.¹"],
        ["10공영1-02-07", "적절한 전략과 다양한 매체를 활용하여 상황과 목적에 맞게 말하거나 쓴다."],
        ["10공영1-02-08", "상대방의 생각이나 관점을 존중하고 언어 예절을 갖추어 표현한다."],
      ],
    },
    question: "💬 두 학교급의 표현 성취기준을 비교해 보세요. 무엇이 같고, 무엇이 달라졌나요?",
    answer: "**중학교에만** 연음·축약 소리를 활용해 말하기 [9영02-01]\n**고등학교에서 넓어짐** 감정 묘사 → 생각·의견·감정·감상 표현, 실물·그림·도표 활용 설명\n**고등학교에서 새로 강조** 어휘·표현을 점검해 명확하게 전달 [10공영1-02-06]\n**고등학교에서 구체화** 상대 배려 [9영02-11] → 생각·관점 존중과 언어 예절 [10공영1-02-08]\n**공통** 경험·계획, 요약, 전략·매체 활용",
    footnote: "¹ [10공영1-02-06] 성취기준 해설: \"이 성취기준은 말하기나 쓰기 과정에서 동료나 교사의 피드백 및 온라인 도구 등을 통해 어휘나 표현의 적절성을 점검하고 수정하여 전달하고자 하는 내용의 명확성을 높이는 것이다.\"\n출처: 교육부. (2022). *영어과 교육과정* (교육부 고시 제2022-33호 [별책 14], pp. 22, 44). 교육부.",
    chatPrompt: "중학교와 고등학교 표현 성취기준, 무엇이 같고 무엇이 달라졌나요?",
  },
  {
    layout: "compare", part: 1, sec: 2,
    kicker: "교육과정 ② 중학교 말하기의 초점",
    title: "중학교 말하기 수업·평가에서 강조할 것",
    chips: [
      { code: "9영02-01", text: "연음·축약된 소리를 활용해 말하기" },
      { code: "9영02-03 · 04", text: "친숙한 주제의 정보·경험·계획 설명하기" },
      { code: "9영02-06", text: "친숙한 주제에 관한 의견 말하기" },
    ],
    left: {
      label: "중학교 수행평가 주제 예시",
      title: "나와 학교생활 · 친숙한 주제",
      points: [
        "우리 학교에서 내가 좋아하는 장소 소개하기 `9영02-03`",
        "지난 주말 경험과 다음 방학 계획 말하기 `9영02-04`",
        "좋아하는 음식 만드는 방법 설명하기 `9영02-03`",
        "교내 휴대폰 사용 규칙에 대한 내 의견 말하기 `9영02-06`",
        "연음·축약을 살려 교과서 대화문 역할극 하기 `9영02-01`",
      ],
    },
    right: {
      label: "고등학교(공통영어1) 주제 예시",
      title: "자료 활용 · 사회적 주제로 확장",
      points: [
        "그래프·통계 자료로 사회 현상 설명하기 `10공영1-02-01`",
        "기사·영상을 보고 핵심 내용 요약 발표하기 `10공영1-02-05`",
        "나의 진로 계획 발표하기 `10공영1-02-03`",
        "AI 활용·환경 등 사회 이슈에 대한 의견 발표 `10공영1-02-04`",
        "피드백으로 표현을 점검하고 다시 발표하기 `10공영1-02-06`",
      ],
    },
  },
  {
    layout: "cards", part: 1, sec: 2,
    kicker: "교육과정 ③ 성취기준 적용 시 고려사항",
    title: "교육과정이 말하는 말하기 지도와 평가",
    cols: 2,
    cards: [
      { icon: "🌱", title: "과정 중에는 유창성", text: "말하기 활동 중에는 의미 전달에 지장을 주지 않는 한 **즉각적인 오류 수정을 자제**한다." },
      { icon: "🎯", title: "최종 결과물은 정확성까지", text: "최종 결과물에 대해서는 유창성뿐 아니라 **정확성**에도 중점을 둔다." },
      { icon: "📏", title: "분석적 · 총괄적 채점", text: "학습자 수준과 평가 과업에 따라 분석적 채점과 총괄적 채점을 적절히 사용한다.",
        back: "**분석적 채점 (Analytic scoring)** 평가 요소(내용·언어·유창성 등)별로 따로 점수를 매겨 합산합니다. 강점과 약점을 진단하고 형성적 피드백을 주기 좋지만, 채점 시간이 많이 듭니다.\n**총괄적 채점 (Holistic scoring)** 수행 전체의 전반적 인상으로 하나의 점수·등급을 매깁니다. 빠르고 의사소통 전반을 보지만, 무엇을 고쳐야 하는지 알려 주기 어렵습니다." },
      { icon: "🔄", title: "형성평가와 피드백", text: "학습 과정에서 형성평가로 성취기준 도달 정도를 점검하고, 적절한 피드백으로 성취기준에 도달하게 한다." },
    ],
    note: "출처: 교육부. (2022). *영어과 교육과정* (교육부 고시 제2022-33호 [별책 14], p. 23). 교육부.",
  },
  {
    layout: "steps", part: 1, sec: 2,
    kicker: "설계 순서",
    title: "말하기 평가를 '제대로' 설계하는 4단계",
    steps: [
      { title: "성취기준 · 소재 결정", text: "이번 학기에 확인할 성취기준을 먼저 정하고, 그에 맞는 단원과 소재를 고릅니다.",
        ex: "[9영02-03] 친숙한 주제에 관해 사실적 정보를 설명한다.\n→ 소재: 우리 학교의 장소 (Lesson 2 Happy School Days)\n→ 과제: 친구에게 우리 학교 장소 추천하기 (소개 → 제안)" },
      { title: "평가기준 확인", text: "내용 적절성 · 어휘 · 구체성 (중학교는 언어 형식까지)을 확인합니다.",
        ex: "장소의 위치·특징·그곳에서 할 수 있는 일을 구체적으로 설명하고, 친구에게 가 보라고 제안하는가? 배운 표현을 정확하게 쓰는가?" },
      { title: "평가 요소 선정", text: "국가 수준 요소 + 교사 재량 요소(과제 완성, 유창성, 전달력, 비언어적 요소, 사전 쓰기 결과물).",
        ex: "내용(장소 정보 2가지 이상) · 언어(소개 *You can ~ there.* → 제안 *Why don't you visit ~?*) · 유창성 · 참여도" },
      { title: "채점기준표(루브릭)", text: "척도별 수행 수준을 구체적으로 기술하고, 학생에게 미리 공개합니다.",
        ex: "요소별 상·중·하 수준을 기술하고 배점을 정합니다. (내용 3 · 언어 3 · 유창성 3 · 참여도 1 = 10점)" },
    ],
    exLabel: "예시 · 중학교 1학년",
    note: "단원 → 활동 순서가 아니라 ==성취기준 · 소재 → 평가기준 → 평가 요소 → 채점기준표== 순서로.",
  },
  {
    layout: "table", part: 1, sec: 2,
    kicker: "루브릭 예시 · 중1 Lesson 2",
    title: "채점기준표 예시 — 친구에게 우리 학교 장소 추천하기",
    equalCols: true,
    head: ["평가 요소 (배점)", "상", "중", "하"],
    rows: [
      ["내용 (3점)", "장소의 위치·특징·그곳에서 할 수 있는 일을 모두 구체적으로 설명한다", "위치·특징·할 수 있는 일 중 2가지를 설명한다", "위치·특징·할 수 있는 일 중 1가지 이하를 설명한다"],
      ["언어 (3점)", "소개 표현(*You can ~ there.*)에 이어 제안 표현(*Why don't you visit ~?*)을 맥락에 맞게 정확히 쓴다", "소개·제안 표현 중 하나만 쓰거나, 형태나 맥락에 오류가 있다", "소개·제안 표현을 쓰지 않는다"],
      ["유창성 (3점)", "멈춤이 거의 없이 자연스럽게 이어 말한다", "멈춤이 있으나 끝까지 말한다", "잦은 멈춤으로 내용이 끊긴다"],
      ["참여도 (1점)", "연습·리허설에 빠짐없이 참여하고 친구 발표를 듣고 기록한다", { text: "연습·리허설에 참여하지 않는다", span: 2 }],
    ],
    under: [
      "※ 내용 요소에서 1점을 받은 경우, 유창성 요소도 1점을 부여한다.",
      "※ 장기 결석 학생이 교사가 안내한 추가 응시 기회에도 응시하지 않은 경우, 해당 평가 요소의 최하점보다 한 단계 낮은 점수(차하점)를 부여한다.",
    ],
    note: "언어 요소를 '문법 전반'이 아니라 ==목표 표현 하나==로 좁히면 학생도 교사도 무엇을 연습할지 분명해집니다.",
  },
  {
    layout: "worksheet", part: 1, sec: 2,
    kicker: "설계 실습",
    title: "교과서 단원으로 말하기 수행평가 설계하기",
    unit: "중학교 1학년 Lesson 2 · Happy School Days",
    pdf: { label: "교과서 PDF 내려받기", url: "assets/M1_L2_Happy_School_Days.pdf" },
    standards: [
      ["9영02-01", "연음이나 축약된 소리를 활용하여 단어, 어구, 문장을 말한다."],
      ["9영02-02", "대상이나 인물의 감정을 묘사한다."],
      ["9영02-03", "친숙한 주제에 관해 사실적 정보를 설명한다."],
      ["9영02-04", "친숙한 주제에 관해 경험이나 계획을 설명한다."],
      ["9영02-05", "친숙한 주제에 관해 일이나 사건의 논리적 관계를 설명한다."],
      ["9영02-06", "친숙한 주제에 관해 자신의 의견을 주장한다."],
      ["9영02-07", "친숙한 주제에 관해 듣거나 읽고 내용을 요약한다."],
      ["9영02-09", "적절한 매체를 활용하여 정보 윤리를 준수하며 말하거나 쓴다."],
      ["9영02-10", "적절한 전략을 활용하여 상황이나 목적에 맞게 말하거나 쓴다."],
      ["9영02-11", "상대방을 배려하는 태도로 말하거나 쓴다."],
    ],
    rubricRows: [["내용", "3"], ["언어", "3"], ["유창성", "3"], ["참여도", "1"]],
    timer: 5,
  },
  {
    layout: "compare", part: 1, sec: 2,
    kicker: "문제 상황 ① 평가의 타당도",
    title: "말하기이긴 하지만, 말하기 '능력'을 보는가?",
    left: {
      label: "타당도가 낮은 예",
      title: "핵심 문장 암송 · 팝송 부르기",
      points: [
        "문장 세트를 외워 1분 안에 말하기",
        "가사 이해 · 발음 · 표정으로 채점하는 노래 부르기",
        "성취기준과 국가 수준 평가 요소(내용·어휘·형식·구체성) 어디에도 맞지 않음",
      ],
    },
    right: {
      label: "타당도를 높이는 방법",
      title: "준비된 즉흥",
      points: [
        "충분히 준비·연습하되 무엇이 나올지는 우연에 맡기기 (임의 짝 · 임의 문항 · 여러 세트 추첨)",
        "학생이 고른 소재, 자기 이야기로 말하기",
        { text: "말하기 구조(문장 시작어)를 제공해도 될까?", back: "**Yes!** 문장 시작어(Sentence starters)는 말하기의 뼈대가 되는 문장 첫머리를 주는 비계(scaffolding)예요. 외울 부담은 줄이고 내용 구성에 집중하게 합니다.\n예) 그림 비교 말하기: *Both paintings show ~.* / *In the first painting, ~.* / *In the second painting, ~.* / *Still, ~.*" },
      ],
    },
    chatPrompt: "말하기 평가에서 말하기 구조(문장 시작어)를 제공해도 될까요? 그렇게 생각한 이유는?",
  },
  {
    layout: "cards", part: 1, sec: 2,
    kicker: "문제 상황 ② 수업 구조",
    title: "우리 교실에서 일어나는 일",
    cols: 3,
    cards: [
      { icon: "📢", title: "일제식 수업", text: "모두 같은 문장을 같은 속도로 따라 말합니다. 누가 실제로 말했는지 알 수 없습니다." },
      { icon: "📋", title: "일괄 피드백", text: "\"전체적으로 발음이 좋았어요.\" 개별 학생은 무엇을 고칠지 모릅니다." },
      { icon: "👂", title: "다 들을 수 없음", text: "45분에 30명. 교사 한 명이 1:1로 듣고 피드백하는 것은 물리적으로 불가능합니다." },
      { icon: "🙋", title: "발화 쏠림", text: "적극적인 몇 명만 말하고, 대부분은 한 시간 내내 영어로 한마디도 하지 않습니다." },
      { icon: "📅", title: "1회성 평가", text: "한 학기 한 번 평가로 끝나면 말하기 습관이 생기지 않습니다." },
      { icon: "🪑", title: "할 일 없는 청중", text: "한 명이 발표하는 동안 나머지 29명은 기다리기만 합니다." },
    ],
  },
  {
    layout: "statement", part: 1, sec: 2,
    big: "Speaking is habit formation.",
    small: "문법·어휘는 '정보'일 뿐. 매 차시 짧게라도 말하고, 기록이 쌓일 때 말하기 능력이 자랍니다.\n— 이석영 수석교사, 서울시교육청TV 2022 말하기 PART 1",
  },
  {
    layout: "cards", part: 1, sec: 2,
    kicker: "AI 도구가 극복하는 지점",
    title: "AI는 무엇을 대신해 줄 수 있을까?",
    cols: 4,
    cards: [
      { icon: "🗣️", title: "발화량", text: "모든 학생이 동시에, 자기 속도로 여러 번 말합니다." },
      { icon: "⚡", title: "즉시 개별 피드백", text: "제출하는 순간 학생마다 다른 피드백을 받습니다." },
      { icon: "🗂️", title: "기록 누적", text: "녹음과 점수가 쌓여 학생도 교사도 성장을 확인합니다." },
      { icon: "🫣", title: "심리적 안전", text: "친구 앞은 부끄러워도 기계 앞에서는 다시 도전합니다." },
    ],
    callout: {
      title: "HTHT (High Touch High Tech) — 교사와 AI의 역할 나누기",
      left: { label: "High Tech · AI", text: "학생 수준에 맞춘 개별 연습과 즉시 피드백으로 지식의 기억·이해를 돕습니다." },
      right: { label: "High Touch · 교사", text: "적용·분석·평가·창조 같은 고차원적 학습을 이끌고, 인간적 연결로 사회·정서적 역량을 키웁니다." },
      source: "아시아교육협회, 하이터치 하이테크 교육의 기본모델",
    },
  },
  {
    layout: "compare", part: 1, sec: 2,
    kicker: "2022 → 2026",
    title: "말하기 AI는 어떻게 달라졌나",
    left: {
      label: "2022년의 AI",
      title: "음성인식 + 일치도 · 별점",
      points: [
        "정해진 문장을 얼마나 원어민처럼 말했는지만 판단",
        "발음 연습 중심 — 의미 있는 의사소통은 '아직 물음표'",
        "교사에게는 별점만 보이고 세부 분석 데이터가 없음",
        "한국 학생 발음을 잘 못 알아들어 학생이 좌절",
      ],
    },
    right: {
      label: "2026년의 AI",
      title: "생성형 AI + 교사 기준 + 리포트",
      points: [
        "교사가 넣은 기준(루브릭)으로 ==내용·논리==까지 피드백 (Snorkl)",
        "AI와 상황 대화, 학생별 발화 분석 (플랭스쿨)",
        "영역별 점수와 취약 단어·문장 리포트 (자라나톡)",
        "학급 단위 대시보드로 교사가 다음 수업을 설계",
      ],
    },
  },
  {
    layout: "cards", part: 1, sec: 2,
    kicker: "오늘의 핵심 설계 원리",
    title: "다양한 피드백을 제공하기",
    cols: 3,
    cards: [
      { icon: "🤖", title: "자동 피드백", text: "발음 · 속도 · 필러 단어 · 필수 표현 포함 여부 · 내용 기준 충족. 즉시, 무제한, 반복 가능." },
      { icon: "🤝", title: "동료 피드백", text: "체크리스트, 역할 나누기, 내용 맞히기 과제. 듣는 학생도 학습합니다." },
      { icon: "👩‍🏫", title: "교사 피드백", text: "자신감 · 청중과의 교감 · 맥락에 맞는 표현 · 성장 과정. AI가 보지 못하는 것." },
    ],
    note: "연습 차시는 ==점수 없이 피드백==으로, 마지막 차시만 채점합니다.",
  },

  /* ───────────── 03 플랭스쿨 ───────────── */
  {
    layout: "section", part: 1, sec: 3, num: "03",
    title: "기능 1 · 플랭스쿨로\n대화문 연습 과제 만들기",
    subtitle: "학생 입장 → 교사 입장 실습",
    items: ["기능 소개와 센스쿨 계정 로그인", "학생으로 과제 수행하기", "교사로 대화문 입력 · 과제 배포 · 리포트 확인"],
  },
  {
    layout: "case", part: 1, sec: 3,
    kicker: "기능 소개",
    title: "플랭스쿨 한눈에 보기",
    hero: true,
    caption: "교과서 연계 · 자체 제작 자료로 영어 말하기 · 쓰기 활동을 하는 AI 에듀테크. 서울특별시교육청교육연구정보원과 MOU로 서울 교사에게 무료로 제공됩니다.",
    boxes: [
      { label: "플랭스쿨 소개", src: "assets/plang/intro.jpg" },
      { label: "메인 메뉴 · 자기주도학습과 클래스", src: "assets/plang/menu.jpg" },
      { label: "교과서 콘텐츠 내려받기 또는 새 활동 만들기", src: "assets/plang/content.jpg" },
    ],
  },
  {
    layout: "image", part: 1, sec: 3,
    kicker: "센스쿨 연계 로그인",
    title: "센스쿨 계정 하나로 바로 들어가기",
    src: "assets/plang/senschool.jpg",
    caption: "센스쿨에 로그인한 뒤 위쪽 아이콘이나 도구모음의 ==플랭스쿨==을 누르면 따로 가입하지 않고 바로 연결됩니다.\n학생도 센스쿨 계정으로 같은 방법으로 들어옵니다.",
  },
  {
    layout: "case", part: 1, sec: 3,
    kicker: "수업 속 플랭스쿨",
    title: "학생은 활동하고, 교사는 실시간으로 봅니다",
    caption: "학생은 교사가 지정한 활동을 수행하고, 교사는 실시간 대시보드로 녹음을 들으며 발전 상황을 관찰합니다.\n워드 클라우드로 ==반 전체가 어려워한 발음==과 ==스피킹에 많이 쓴 단어==를 보고 전체 피드백을 줄 수 있습니다.",
    grid2: true,
    boxes: [
      { label: "학생 · 교사가 지정한 활동 수행", src: "assets/plang/class_photo.jpg" },
      { label: "교사 · 실시간 대시보드", src: "assets/plang/dashboard.jpg" },
      { label: "교사 · 녹음 듣기와 AI 평가 확인", src: "assets/plang/detail_speaking_c.jpg" },
      { label: "교사 · 워드 클라우드로 전체 피드백 (발음이 어려운 단어)", src: "assets/plang/cloud_pron_tight.jpg" },
    ],
  },
  {
    layout: "access", part: 1, sec: 3,
    title: "실습 ① 학생이 되어 플랭스쿨 과제 수행하기",
    role: "학생",
    minutes: 12,
    url: "https://app.plang.ai/",
    urlLabel: "플랭스쿨 학생 로그인 열기",
    service: "plang",
    steps: [
      "브라우저 ==시크릿 창==에서 아래 버튼으로 학생 로그인 페이지에 들어갑니다",
      "오른쪽에 배정된 아이디 · 비밀번호로 로그인합니다",
      "해야 할 활동에서 *연수용: Why don't you~? 제안하기* → *활동 참여하기*를 누릅니다",
      "표현 트레이닝(영작하기 → 리스닝 → 스피킹)과 Speaking을 수행합니다",
      "AI 피드백을 확인하고 한 번 더 도전해 결과를 비교합니다",
    ],
    tip: "학생 입장에서 '어디서 막히는지'를 기억해 두세요. 교사 실습에서 과제를 설계할 때 씁니다.",
    chatPrompt: "실습 ①: 학생으로 해 보니 가장 좋았던 점 / 막혔던 점은?",
  },
  {
    layout: "case", part: 1, sec: 3,
    kicker: "학생 화면 읽기",
    title: "AI 피드백은 무엇을 알려 주나",
    cols: "1fr 2.2fr",
    caption: "학생은 영상 상황을 보고 문장을 만들어 말하고, AI는 발음 정확성 · 유창성 · 읽는 속도 · 머뭇거림을 바로 분석합니다.",
    boxes: [
      { label: "학생 화면 · 표현 트레이닝(영작하기)", src: "assets/plang/student_task.jpg" },
      { label: "발화 분석 · 정확성 · 유창성 · 속도", src: "assets/plang/detail_reading.jpg" },
    ],
  },
  {
    layout: "practice", part: 1, sec: 3,
    title: "실습 ② 교사가 되어 대화문 과제 만들기",
    role: "교사",
    minutes: 18,
    steps: [
      "==센스쿨 계정==으로 플랭스쿨에 로그인하고 *과제 만들기*를 선택합니다",
      "*표현 트레이닝* 활동으로 Key expression을 정합니다",
      "이어서 *Speaking* 활동을 제작합니다",
      "체험 학급에 과제를 배포하고, *학생 화면에서 보기*를 선택해 체험합니다",
    ],
    tip: "*학생 화면에서 보기*를 쓰면 교사 계정 그대로 학생이 보는 화면을 체험할 수 있습니다.",
    chatPrompt: "실습 ②: 내 과제의 Key expression과 Speaking 상황을 공유해 주세요.",
  },
  {
    layout: "case", part: 1, sec: 3,
    kicker: "교사 화면 읽기",
    title: "리포트로 다음 수업 설계하기",
    hero: true,
    caption: "누가 끝냈는지, 학급이 어떤 단어를 어려워하는지 보고 다음 차시의 첫 5분을 정합니다.",
    boxes: [
      { label: "활동별 제출 현황", src: "assets/plang/progress_list.jpg" },
      { label: "발음이 어려운 단어", src: "assets/plang/cloud_pron.jpg" },
      { label: "많이 사용한 단어", src: "assets/plang/cloud_words.jpg" },
    ],
  },
  {
    layout: "steps", part: 1, sec: 3,
    kicker: "수업 설계 팁",
    title: "Key Expression Drill 뒤에는 Authentic Speaking 더하기",
    steps: [
      { title: "Reading Aloud", text: "교과서 또는 TTS로 만든 대화문 음성을 듣고 따라 합니다." },
      { title: "Listening", text: "Key expression을 활용한 대화문을 듣고 이해도를 확인합니다." },
      { title: "AI Speaking", text: "주어진 상황에서 나만의 발화를 연습합니다." },
      { title: "진짜 소통", text: "옆 짝 또는 모둠과 면대면으로 소통합니다." },
    ],
    note: "앱 연습은 정확성과 발화량을, 교실 활동은 유창성과 의미를 키웁니다.",
  },
  /* ───────────── 04 AI Studio TTS ───────────── */
  {
    layout: "section", part: 1, sec: 4, num: "04",
    title: "기능 2 · Google AI Studio TTS로\n대화문 만들기",
    subtitle: "교사 입장 실습",
    items: ["의사소통 기능으로 대화문 생성", "화자 2명 · 목소리 · 말투 · 속도 지정", "느린 버전 / 보통 버전 내려받기"],
  },
  {
    layout: "cards", part: 1, sec: 4,
    kicker: "왜 직접 만들까?",
    title: "교과서 음원만으로 부족한 순간",
    cols: 3,
    cards: [
      { icon: "🐢", title: "수준별 속도", text: "같은 대화를 느린 버전과 자연스러운 버전으로 나눠 제공합니다." },
      { icon: "🎭", title: "맥락 맞춤", text: "우리 학교 · 우리 반 상황에 맞는 대화로 바꿔 듣고 말합니다." },
      { icon: "🔁", title: "연습 자료로 재사용", text: "만든 대화문은 플랭스쿨 · 자라나톡 과제로 그대로 넣습니다." },
    ],
  },
  {
    layout: "prompt", part: 1, sec: 4,
    kicker: "STEP 1 · 대화문 만들기 (Gemini · ChatGPT 등)",
    title: "의사소통 기능으로 대화문 생성 프롬프트",
    code:
`너는 중학교 영어 교사야. 아래 조건으로 A-B 두 사람의 대화문을 써 줘.

- 의사소통 기능: 경험 묻고 답하기 (Have you ever ~? / I have ~.)
- 학년·수준: 중학교 2학년, CEFR A2
- 상황: 주말에 다녀온 장소에 대해 친구와 이야기하기
- 길이: 8턴, 한 턴은 1~2문장
- 조건: 목표 표현을 3번 이상 자연스럽게 쓰기, 쉬운 어휘 사용
- 출력 형식:
  A: ...
  B: ...`,
    note: "목표 표현 · 학년 · 상황 · 길이를 바꿔 가며 여러 버전을 만들어 보세요.",
    exampleLabel: "💬 생성 결과 예시 보기",
    example: `
<h2>프롬프트를 넣으면 이렇게 나와요</h2>
<p class="ex-meta">의사소통 기능: 경험 묻고 답하기 (Have you ever ~? / I have ~.) · 중학교 2학년 · CEFR A2 · 주말에 다녀온 장소 · 8턴</p>
<pre>A: Hi, Mina! How was your weekend?
B: It was great. I went to Seoul Children's Grand Park.
A: Cool! Have you ever been there before?
B: No, I haven't. It was my first time. Have you ever visited it?
A: Yes, I have. I saw the elephants there last year.
B: I saw them, too! Have you ever ridden the little train in the park?
A: No, I haven't. Is it fun?
B: Yes, it is. Let's go there together next time!</pre>
<h3>확인할 점</h3>
<ul>
<li>목표 표현 <i>Have you ever ~?</i>가 3번 이상 자연스럽게 나오는지</li>
<li>학년 수준에 맞지 않는 어휘가 없는지 (어려운 단어는 쉬운 말로 바꿔 달라고 다시 요청)</li>
<li>A·B 두 사람의 대화인지 (AI Studio 대화 음성은 화자 2명까지)</li>
</ul>
<p class="ex-note">※ AI가 만든 예시입니다. 같은 프롬프트라도 실행할 때마다 결과가 조금씩 달라집니다.</p>`,
  },
  {
    layout: "steps", part: 1, sec: 4,
    kicker: "STEP 2 · Google AI Studio",
    title: "Generate speech로 음성 만들기",
    steps: [
      { title: "새 대화 만들기", text: "aistudio.google.com에 구글 계정으로 로그인\n→ Generate speech\n→ ==Create new dialog==를 누릅니다." },
      { title: "블록마다 화자 정하기", text: "블록 왼쪽 위 *Speaker* 메뉴에서 A 역할 목소리를 고릅니다. *+ Add speech block*으로 블록을 늘리고 B 역할 목소리로 바꿉니다." },
      { title: "한 블록에 한 턴씩", text: "대화문을 위에서부터 한 턴씩 붙여넣습니다. *A:* · *B:* 표시는 빼고 대사만 넣습니다. 말투는 블록의 *Style*에서 정합니다." },
      { title: "조절 · 실행 · 내려받기", text: "오른쪽 *Model settings*에서 Temperature를 정합니다.\nRun → 들어 보고 오디오를 내려받습니다." },
    ],
    note: "여러 줄을 한 블록에 통째로 붙여넣으면 한 사람 목소리로 모두 읽습니다. 화자가 바뀔 때마다 블록을 새로 만드세요. (화자는 2명까지)",
  },
  {
    layout: "prompt", part: 1, sec: 4,
    kicker: "STEP 3 · 말투와 속도 조절",
    title: "스타일 지시문 예시",
    code:
`# 느린 버전 (기초 학습자용) — 모든 블록의 Style 칸에
Slow and clear, for English learners. Short pauses between sentences.

# 보통 버전 (자연스러운 속도)
Natural conversational pace, like teenage friends chatting after school.

# 감정 연습용 — 블록마다 다르게
A 블록: Surprised and excited.
B 블록: A little tired, but friendly.`,
    note: "Style은 블록마다 따로 정합니다(블록의 *Style* 메뉴 → 맨 위 입력 칸). **느린 버전**을 먼저 Run해서 내려받고, Style 문장만 바꿔 **보통 버전**을 한 번 더 만드세요.",
  },
  {
    layout: "table", part: 1, sec: 4,
    kicker: "STEP 3 · 목소리 표현 조절",
    title: "Temperature로 목소리의 표현력 정하기",
    equalCols: false,
    head: ["Temperature 범위", "목소리 특징", "추천 활용 상황"],
    rows: [
      ["낮음 `0.0 ~ 0.3`", "억양 변화가 적고 차분하며 또박또박 읽습니다. 같은 대본을 여러 번 생성해도 거의 같은 톤으로 일관되게 나옵니다.", "뉴스 앵커, 안내 방송, ==학습용 듣기 자료==, 정확한 발음 전달"],
      ["중간 `0.5 ~ 1.0`", "자연스러운 강세와 호흡이 들어가는 가장 무난한 대화 톤. 기계음 느낌을 줄이면서도 안정감을 유지합니다.", "일반 내레이션, 설명·강의 콘텐츠, ==일상 대화문=="],
      ["높음 `1.2 ~ 2.0`", "감정의 높낮이와 말투의 즉흥성이 커져 성우처럼 다채롭게 연기합니다. 단, 1.5 이상으로 너무 높이면 억양이 과장되거나 발음이 뭉개질 수 있습니다.", "드라마·애니메이션 더빙, 구연동화, ==극적인 스토리텔링=="],
    ],
    note: "말하기 수업에서는 듣기·섀도잉 자료는 **낮음**, 교과서 대화문은 **중간**, 감정을 살리는 역할극 자료는 **높음(1.5 미만)**으로 만들어 보세요.\nTemperature는 오른쪽 *Model settings*에서 조절합니다. (기본값 1)",
  },
  {
    layout: "practice", part: 1, sec: 4,
    title: "실습 ③ AI Studio로 대화문 음성 만들기",
    role: "교사",
    minutes: 12,
    steps: [
      "교과서 의사소통 기능 하나를 고릅니다",
      "AI에게 A-B 대화문(6~8턴)을 만들게 합니다",
      "AI Studio → Create new dialog → 블록마다 화자를 정해 한 턴씩 붙여넣습니다",
      "말투 · 속도 지시문과 Temperature를 정하고 *Run*을 누릅니다",
      "느린 버전 / 보통 버전 두 개를 내려받습니다",
      "완성한 ==대화문 텍스트==를 채팅에 공유합니다 (플랭스쿨 과제로도 활용)",
    ],
    links: [{ label: "AI Studio 음성 생성 열기", url: "https://aistudio.google.com/generate-speech" }],
    tip: "AI Studio는 만 18세 이상 이용 서비스예요. 학생이 직접 쓰기보다 교사가 만들어 오디오만 제공하세요.",
    chatPrompt: "실습 ③: 완성한 대화문의 의사소통 기능과 첫 두 줄을 공유해 주세요.",
  },

  {
    layout: "break",
    minutes: 10,
    text: "2부에서는 Snorkl, 패들렛, 자라나톡을 만나요.",
  },

  /* ───────────── 05 Snorkl ───────────── */
  {
    layout: "section", part: 2, sec: 5, num: "05",
    title: "기능 3 · Snorkl로\n루브릭 기반 말하기 수업·평가",
    subtitle: "학생 입장 → 교사 입장 실습",
    items: ["기능 소개와 무료 · 유료 기준", "학생으로 응답하고 다시 도전하기", "교사로 기준 넣어 활동 만들기 · 결과 확인"],
  },
  {
    layout: "case", part: 2, sec: 5,
    kicker: "수업 사례",
    title: "Snorkl로 말하기 수행평가 준비하기",
    hero: true,
    caption: "원고 작성 → Snorkl 말하기 연습 → AI 피드백 → 수정 → 교실 발표와 교사 피드백",
    boxes: [
      { label: "학생 응답 · 시간대별 AI 피드백", src: "assets/snorkl/feedback.jpg" },
      { label: "활동 설정 · 질문과 AI 피드백 기준", src: "assets/snorkl/setup.jpg" },
      { label: "학급 답변 모아 보기 · 성취 수준", src: "assets/snorkl/answers.jpg" },
    ],
  },
  {
    layout: "cards", part: 2, sec: 5,
    kicker: "Snorkl 소개",
    title: "교사의 기준으로 피드백하는 AI",
    cols: 2,
    cards: [
      { icon: "🎙️", title: "음성", text: "말로 설명하거나 발표합니다. 구술 · 발표 연습에 집중." },
      { icon: "🖍️", title: "화이트보드 + 음성", text: "그리거나 쓰면서 설명합니다. 최종 구술평가 시뮬레이션." },
      { icon: "📝", title: "쓰기", text: "생각과 근거를 글로 정리합니다. 발표 대본 작성." },
      { icon: "🗺️", title: "화이트보드만", text: "개념과 관계를 시각적으로 구조화합니다. 말하기 뼈대 잡기." },
    ],
    note: "교사가 입력한 과제와 기준(필수 표현, 내용 요소, 척도)을 바탕으로 제출 즉시 학생마다 피드백을 줍니다.",
  },
  {
    layout: "table", part: 2, sec: 5,
    kicker: "계정 기준",
    title: "무료와 유료는 무엇이 다른가",
    head: ["기능", "Free (교사 개인)", "Premium (학교 · 교육청)"],
    rows: [
      ["가격", "무료", "견적 문의"],
      ["학급", "무제한", "무제한"],
      ["활동(Activity)", "총 20개까지 생성", "무제한"],
      ["AI 피드백 · 공동 교사 · Snorkl Library", "포함", "포함"],
      ["Activity Insights (학급 분석)", "포함", "포함"],
      ["Snorkl Coach · 학교 대시보드 · 학교 라이브러리", "—", "포함"],
    ],
  },
  {
    layout: "practice", part: 2, sec: 5,
    title: "실습 ④ 학생이 되어 Snorkl에 응답하기",
    role: "학생",
    minutes: 12,
    steps: [
      "오른쪽 버튼으로 실습 활동에 들어갑니다",
      "과제를 읽고 30초~1분 동안 영어로 말해 녹음합니다",
      "AI 피드백을 읽습니다: 잘한 점 · 고칠 점 · 기준 충족 여부",
      "피드백을 반영해 ==다시 녹음==합니다",
      "처음과 두 번째 응답의 피드백을 비교합니다",
    ],
    links: [{ label: "Snorkl 실습 활동 열기", url: "https://student.snorkl.app/712xvg" }],
    tip: "녹음 → AI 피드백 → 검토 · 수정 → 재도전. 이 순환이 연습 차시의 핵심입니다.",
    chatPrompt: "실습 ④: 두 번째 응답에서 무엇이 달라졌나요?",
  },
  {
    layout: "steps", part: 2, sec: 5,
    kicker: "실패를 허용하는 연습",
    title: "Snorkl의 선순환 구조",
    steps: [
      { title: "기록", text: "음성 · 텍스트 · 화이트보드로 자신의 생각을 말합니다." },
      { title: "AI 피드백", text: "교사 기준에 따라 강점과 개선점을 즉시 확인합니다." },
      { title: "검토 · 수정", text: "피드백을 바탕으로 자신의 논리와 표현을 점검합니다." },
      { title: "재시도", text: "수정한 내용으로 다시 제출해 성취도를 높입니다." },
    ],
    note: "학생들은 교사의 개입 없이도 스스로 피드백을 받아들이고 다시 시도하며 내용의 완성도를 높입니다.",
  },

  {
    layout: "cards", part: 2, sec: 5,
    kicker: "알아 두면 좋은 기능",
    title: "채점 단계와 알아 두면 좋은 기능",
    cols: 2,
    cards: [
      { icon: "🏅", title: "채점 단계 (탁월 · 성취 · 발전 중)", text: "**탁월(4점)** 충분하고 체계적이며 깊이 이해하고 있습니다.\n**성취(3점)** 대부분 완성되고 명확합니다.\n**발전 중(2점)** 근거는 있지만 핵심 내용이나 연결이 빠져 있습니다.\n**아직(0~1점)** 근거가 없거나 불분명합니다." },
      { icon: "🧭", title: "스노클 코치 (Snorkl Coach)", text: "화이트보드 옆 채팅창의 AI 도우미입니다. 답을 알려 주지 않고 안내 질문으로 막힌 곳을 풀어 줍니다. 교사는 학생과 코치의 대화를 모두 볼 수 있습니다.\n활동 설정에서 켜며(기본 꺼짐), ==유료(Premium) 전용==입니다." },
      { icon: "👥", title: "공동작업 (Peer-to-peer)", text: "자기 응답을 낸 뒤 친구들의 응답을 익명으로 보고 글 · 스크린샷 · 영상으로 댓글을 남깁니다. 친구의 AI 피드백은 볼 수 없습니다.\n교사는 보기만 / 댓글까지, 전체 / 우수 응답만을 고릅니다." },
      { icon: "📊", title: "인사이트 (Insights)", zoom: { label: "인사이트 예시 보기", src: "assets/snorkl/insights.jpg" }, text: "활동마다 자동으로 만들어집니다. 우수 응답 3개와 비슷한 오류끼리 묶은 오개념 그룹을 보여 줍니다.\n이름을 가리고 우수 응답을 반 전체와 나눌 수 있습니다." },
    ],
  },

  {
    layout: "prompt", part: 2, sec: 5,
    kicker: "교사 실습 준비 · AI로 활동지 만들기",
    title: "프롬프트로 Snorkl 활동지 이미지 한 장 만들기",
    code:
`너는 중학교 영어 교사야. Snorkl '화이트보드 녹화' 활동의 배경으로 쓸 활동지 이미지 1장을 만들어 줘.

[활동 정보]
- 학년 · 수준: 중학교 1학년, CEFR A1~A2
- 의사소통 기능: 제안하기 (Why don't you ~? / How about ~ing?)
- 상황: 주말에 무엇을 할지 고민하는 친구에게 활동을 제안하기
- 미션: 친구의 고민을 듣고 활동 2가지를 제안하고, 각각 이유를 말하기
- 필수 표현: Why don't you ~? / How about ~ing? / because ~
- 최소 분량: 4문장 이상, 30초 이상 말하기

[이미지 구성]
- 가로 16:9, 흰 배경, 큰 글씨, 장식 그림은 작게 1개, 영어 철자는 정확하게
- 위: 활동 제목 · 상황(한국어 1~2문장) · 미션 / 가운데: 필수 표현 박스(굵게)
- 아래 절반: ✏️ 초안 쓰기 칸(밑줄 5줄) + "초안을 쓰고, 보며 말해 녹음하세요"
- 오른쪽 아래 체크리스트: □ 필수 표현 □ 이유 □ 4문장 이상`,
    note: "활동 · 필수 표현 · 최소 분량만 바꾸면 어느 단원에도 쓸 수 있습니다. 글자가 깨지면 \"영어 글자를 정확하게 다시 그려 줘\"라고 한 번 더 요청하세요.",
    exampleLabel: "🖼 활동지 구성 예시 보기",
    example: `
<h2>이렇게 만들어집니다</h2>
<p class="ex-meta">화이트보드 배경으로 넣으면 학생은 초안 칸에 직접 쓰고, 초안을 보며 녹음합니다.</p>
<img src="assets/snorkl/worksheet_example.jpg" alt="" style="width:100%;border-radius:10px;border:1px solid #e5e7ec">
<p class="ex-note">※ AI가 만든 예시입니다. 같은 프롬프트라도 도구와 실행할 때마다 모양이 조금씩 달라집니다.</p>`,

  },
  {
    layout: "practice", part: 2, sec: 5,
    title: "실습 ⑤ 교사가 되어 Snorkl 활동 만들기",
    role: "교사",
    minutes: 18,
    steps: [
      "Snorkl에 교사로 로그인하고 학급을 만듭니다",
      "AI에게 프롬프트로 ==활동지 이미지 한 장==(초안 쓰기 칸 포함)을 만들게 합니다",
      "새 활동: ==화이트보드 녹화==를 고르고 활동지 이미지를 화이트보드에 넣습니다",
      "질문 칸에 과제를 쓰고, AI 피드백은 *질문 기반 생성*으로 만든 뒤 기준을 다듬습니다",
      "활동 링크를 ==전체 채팅방==에 공유하고, 다른 선생님의 활동 하나에 시크릿 창에서 응답합니다",
      "내 활동에 들어온 응답과 AI 피드백을 확인하고 ==교사 피드백==을 한 줄 덧붙입니다",
    ],
    links: [{ label: "Snorkl", url: "https://snorkl.app" }],
    tip: "AI가 놓친 것(자신감, 표현의 맥락, 성장)을 교사 피드백으로 채워 보세요.",
    chatPrompt: "실습 ⑤: 내 Snorkl 활동 링크를 공유해 주세요.",
  },
  {
    layout: "compare", part: 2, sec: 5,
    kicker: "피드백 결합",
    title: "AI가 보는 것, 교사가 보는 것",
    left: {
      label: "AI의 영역 · 기술적 지표",
      title: "측정할 수 있는 것",
      points: [
        "필수 표현 · 내용 요소 포함 여부",
        "발음 정확도 · 말하기 속도 · 필러 단어",
        "기준(루브릭) 척도에 따른 1차 판단",
        "즉시 · 반복 · 모든 학생에게 동시에",
      ],
    },
    right: {
      label: "교사의 영역 · 정의적 · 맥락적 지표",
      title: "측정하기 어려운 것",
      points: [
        "자신감 — 수치로 담기지 않는 태도와 열정",
        "청중 교감 — 친구들과의 상호작용과 호응",
        "논리적 뉘앙스 — 문맥에 맞는 감정선과 설득력",
        "성장 — 지난번보다 나아진 점",
      ],
    },
    note: "AI가 '기본기'를 점검하는 동안, 교사는 학생의 '성장과 감성'에 집중합니다.",
  },
  {
    layout: "table", part: 2, sec: 5,
    kicker: "평가 설계 예시",
    title: "연습은 AI 피드백으로, 평가는 마지막에",
    head: ["차시", "활동", "피드백 주체", "점수"],
    rows: [
      ["1", "목표 표현 듣기 · 대본 쓰기", "교사 (원고 댓글)", "—"],
      ["2", "Snorkl 말하기 연습 → 다시 도전", "AI (기준 기반)", "—"],
      ["3", "짝과 랜덤 문항으로 리허설 · 체크리스트", "동료", "—"],
      ["4", "본 평가: 랜덤 문항 · 청중 듣기 과제", "교사 (루브릭)", "채점"],
    ],
    note: "1~3차시를 점수에 넣지 않았더니 하위 학생도 발화를 해냈고, 점수 편차가 오히려 줄었습니다.",
  },

  /* ───────────── 06 패들렛 ───────────── */
  {
    layout: "section", part: 2, sec: 6, num: "06",
    title: "기능 4 · 패들렛 AI 음성으로\n내 글 듣고 따라 읽기",
    subtitle: "학생 입장 실습",
    items: ["내 글을 AI 음성으로 만들기", "속도를 조절하며 따라 읽기", "내 목소리로 녹음해 비교하기"],
  },
  {
    layout: "cards", part: 2, sec: 6,
    kicker: "왜 '내 글'을 AI 목소리로?",
    title: "쓰기에서 말하기로 넘어가는 다리",
    cols: 3,
    cards: [
      { icon: "✍️", title: "내 글이 대본", text: "남의 대본이 아니라 내가 쓴 문장이라 외우지 않아도 입에 붙습니다." },
      { icon: "🎧", title: "모델 음성", text: "모르는 단어의 발음과 문장 리듬을 바로 들을 수 있습니다." },
      { icon: "🪞", title: "비교와 성찰", text: "AI 음성과 내 녹음을 나란히 두고 스스로 차이를 찾습니다." },
    ],
    note: "패들렛 AI 음성: 포스트 작성 창에서 텍스트를 넣으면 음성 파일을 만들어 첨부합니다 (40개 이상 언어).",
  },
  {
    layout: "practice", part: 2, sec: 6,
    title: "실습 ⑥ 패들렛에서 내 글 듣고 따라 읽기",
    role: "학생",
    minutes: 12,
    steps: [
      "연수용 패들렛 보드에 들어갑니다",
      "첨부 메뉴에서 ==AI 음성==을 고릅니다",
      "입력 칸에 나에 대한 글 3~4문장을 영어로 씁니다",
      "재생 속도를 바꿔 가며 따라 읽습니다 (느리게 → 보통)",
      "댓글에 ==오디오 레코더==로 내 목소리를 녹음해 첨부합니다",
      "친구들의 포스트를 듣고 댓글로 칭찬을 남깁니다",
    ],
    links: [{ label: "연수용 패들렛 열기", url: "https://padlet.com/songrye2/1-padlet-ai-8jv61a9a3nj5kkq7" }],
    tip: "학생 글은 완벽하지 않아요. 음성으로 만들기 전에 고쳐 쓰기 단계를 꼭 넣으세요.",
    chatPrompt: "실습 ⑥: 내 글을 AI 음성으로 들어 보니 어땠나요?",
  },
  {
    layout: "cards", part: 2, sec: 6,
    kicker: "지도 포인트",
    title: "이렇게 지도해요",
    cols: 3,
    cards: [
      { icon: "🔁", title: "고쳐 쓰고 다시 듣기", text: "어색하게 들리는 문장은 글로 돌아가 고친 뒤 다시 음성으로 만듭니다." },
      { icon: "🎧", title: "AI 음성과 내 녹음 비교하기", text: "같은 포스트에 달린 AI 음성과 내 녹음을 한 문장씩 번갈아 들으며 발음·속도·끊어 읽기의 차이를 찾습니다." },
      { icon: "💬", title: "댓글 피드백", text: "체크리스트 한 줄(속도 · 또렷함 · 목표 표현)로 친구에게 피드백합니다." },
    ],
    note: "쓰기 연계 말하기 평가: 쓰기 최종본 → 구어체로 다듬기 → TTS로 듣고 따라 읽기 → 리허설 → 발표",
  },

  /* ───────────── 07 자라나톡 ───────────── */
  {
    layout: "section", part: 2, sec: 7, num: "07",
    title: "기능 5 · 자라나톡으로\n말하기 연습과 자동 피드백 받기",
    subtitle: "학생 입장 실습",
  },  {
    layout: "case", part: 2, sec: 7,
    kicker: "자라나톡 소개",
    title: "서울 자라나톡이란?",
    caption: "서울시교육청의 영어 말하기 연습 플랫폼입니다. 교과서 의사소통 기능 Lesson과 대화 · 더빙 · 미션 챌린지로 연습하고, AI가 발음 · 억양 · 강세/리듬 · 속도를 바로 분석합니다.\n교사는 센 메일로 가입하고, 학생은 회원가입 없이 교사가 만든 계정으로 로그인합니다.",
    boxes: [
      { label: "선생님 사이트 · 학급 · 학생 관리", src: "assets/jarana/teacher.jpg" },
      { label: "학생 사이트 · 과제와 Lesson", src: "assets/jarana/student.jpg" },
    ],
  },

  {
    layout: "table", part: 2, sec: 7,
    kicker: "기능 한눈에 보기",
    title: "서울 자라나톡의 네 가지 연습",
    head: ["기능", "무엇을 하나", "교사가 만들기"],
    rows: [
      ["Lesson", "의사소통 기능별 핵심표현을 Intro → Start → Grow → Fly 단계로 연습 (교과서 기반 200개)", "—"],
      ["대화 챌린지", "역할을 골라 AI와 대화문 말하기", "대본 입력"],
      ["더빙 챌린지", "영상 클립에 더빙하며 속도감 있게 말하기", "영상 + 대본"],
      ["미션 챌린지", "대본 없이 AI와 상황별 역할극, 미션 1~3개 수행", "상황 · AI 역할 · 미션"],
      ["과제 · 리포트", "Lesson과 챌린지를 묶어 부여, 취약 단어 3개 · 문장 2개 확인", "학급 · 학생별 부여"],
    ],
    note: "출처: 「한눈에 보는 2026 서울 자라나 톡」, 자라나톡 선생님용 사용 매뉴얼",
  },
  {
    layout: "cards", part: 2, sec: 7,
    kicker: "자동 피드백",
    title: "자라나톡은 무엇을 채점하나",
    cols: 4,
    cards: [
      { icon: "🔤", title: "단어 발음", text: "음소별 정확성, 음소 누락 · 추가, 발음 왜곡" },
      { icon: "📈", title: "억양", text: "문형에 따른 음의 높낮이 변화" },
      { icon: "🥁", title: "강세 / 리듬", text: "음성의 강약, 음절 길이" },
      { icon: "🌊", title: "속도 / 흐름", text: "발화 속도, 쉼의 길이와 빈도, 단어 연결" },
    ],
    note: "학생 능숙도(상 · 중 · 하)를 지정하면 같은 점수라도 코멘트(Try again ~ Excellent) 기준이 달라집니다. 수준별 피드백의 예.",
  },
  {
    layout: "access", part: 2, sec: 7,
    title: "실습 ⑦ 학생이 되어 자라나톡 체험하기",
    role: "학생",
    minutes: 12,
    url: "https://jaranatalk.sen.go.kr/auth/login",
    urlLabel: "자라나톡 로그인 페이지 열기",
    service: "jarana",
    school: "송례중학교",
    steps: [
      "아래 버튼으로 자라나톡 로그인 페이지에 들어갑니다",
      "학교 검색에서 ==송례중학교==를 검색해 고릅니다",
      "오른쪽에 배정된 아이디·비밀번호로 학생 로그인합니다",
      "Lesson 하나를 골라 단계별로 녹음하고, 영역별 점수와 빨간색 표시를 확인합니다",
    ],
    tip: "강의자가 계정을 배포하면 선생님만의 체험 계정이 나타나요. 다른 사람과 겹치지 않습니다.",
  },


  /* ───────────── 08 마무리 ───────────── */
  {
    layout: "section", part: 2, sec: 8, num: "08",
    title: "마무리",
    subtitle: "내 수업에 써 볼 도구 하나 고르기",
  },
  {
    layout: "practice", part: 2, sec: 8,
    title: "마무리 · 내 수업에 써 볼 도구 하나 고르기",
    role: "교사",
    minutes: 8,
    steps: [
      "오늘 배운 도구 중 내 수업 · 평가에 써 볼 도구를 ==하나== 고릅니다\n(플랭스쿨 · AI Studio TTS · Snorkl · 패들렛 · 자라나톡)",
      "어느 학년 · 단원 · 차시에 쓸지 정합니다",
      "학생이 무엇을 하고, AI와 교사가 어떤 피드백을 줄지 한두 문장으로 씁니다",
      "채팅창에 공유하고, 마음에 드는 동료의 계획에 👍를 누릅니다",
    ],
    tip: "형식: 도구 / 학년 · 단원 / 활용 방법\n예) Snorkl / 중1 Lesson 2 / 장소 추천 말하기를 AI 피드백 받으며 3번 녹음한 뒤, 짝과 랜덤 문항으로 리허설",
    chatPrompt: "마무리: 도구 / 학년 · 단원 / 활용 방법을 한두 문장으로 공유해 주세요.",
  },

  {
    layout: "cards", part: 2, sec: 8,
    kicker: "에듀테크 활용 말하기 수업·평가",
    title: "꼭 기억할 유의점",
    cols: 3,
    cards: [
      { icon: "🏫", title: "학교운영위원회 심의", text: "학생 개인정보를 처리하거나 성취기준 관련 콘텐츠가 있는 학습지원 소프트웨어는 심의를 거칩니다. (초·중등교육법 제29조의2)" },
      { icon: "🔞", title: "연령 조건 · 동의", text: "서비스별 이용 연령을 확인하고, 만 14세 미만은 보호자 동의를 받습니다. 녹음 음성도 개인정보입니다." },
      { icon: "🧑‍⚖️", title: "평가의 주체는 교사", text: "AI 점수를 그대로 믿지 않습니다. 교사가 기준을 세우고 최종 판단합니다." },
      { icon: "🔁", title: "연습은 피드백으로", text: "연습 과정은 점수가 아니라 피드백으로. AI 드릴 뒤에는 진짜 소통 활동을." },
      { icon: "🎙️", title: "음성인식의 한계", text: "한국 학생 발음을 잘못 알아들을 수 있음을 미리 알려 좌절을 줄입니다." },
      { icon: "🧭", title: "본질과 원리", text: "도구는 바뀝니다. 말하기 수업·평가의 본질과 원리를 중심에 둡니다." },
    ],
    note: "수업 전 점검: 계정 · 로그인 · 마이크 권한 · 네트워크",
  },
  {
    layout: "end",
    title: "We can speak English!",
    subtitle: "오늘 만든 대화문 · 과제 · 활용 계획으로 올해 수업을 시작해 보세요.\n감사합니다.",
  },
];

/* 실습 ③ 단계별 팁 카드: 앞 슬라이드 내용을 그대로 가져와 팝업으로 보여 줍니다. */
(function () {
  const find = (t) => window.SLIDES.find((s) => s.title === t);
  const dlg = find("의사소통 기능으로 대화문 생성 프롬프트");
  const how = find("Generate speech로 음성 만들기");
  const sty = find("스타일 지시문 예시");
  const tmp = find("Temperature로 목소리의 표현력 정하기");
  const pr = find("실습 ③ AI Studio로 대화문 음성 만들기");
  if (!pr) return;
  const sn = find("프롬프트로 Snorkl 활동지 이미지 한 장 만들기");
  const p5 = find("실습 ⑤ 교사가 되어 Snorkl 활동 만들기");
  if (sn && p5) p5.stepTips = { 1: [{ label: "활동지 프롬프트", title: sn.title, code: sn.code, note: sn.note }] };
  pr.stepTips = {
    1: [{ label: "대화문 프롬프트", title: dlg.title, code: dlg.code, note: dlg.note }],
    3: [
      { label: "스타일 지시문", title: sty.title, code: sty.code, note: sty.note },
      { label: "Temperature", title: tmp.title, head: tmp.head, rows: tmp.rows, note: tmp.note },
    ],
    4: [{ label: "버전 만드는 법", title: "느린 버전 · 보통 버전 만들기",
      steps: [
        { title: "느린 버전", text: "모든 블록의 *Style* 칸에 `Slow and clear, for English learners.`를 넣고 Temperature를 **낮게(0.3 안팎)** → Run → 내려받기" },
        { title: "보통 버전", text: "같은 블록에서 Style만 `Natural conversational pace.`로 바꾸고 Temperature를 **1 안팎**으로 → Run → 내려받기" },
      ],
      note: "대화문과 목소리는 그대로 두고 Style과 Temperature만 바꾸면 됩니다. 파일 이름에 slow / normal을 붙여 두면 헷갈리지 않아요." }],
  };
})();
