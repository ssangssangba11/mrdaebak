import "jsr:@supabase/functions-js/edge-runtime.d.ts"

//API Keys (supabse secret)
const GOOGLE_CLOUD_SPEECH_TO_TEXT_API_KEY = Deno.env.get("GOOGLE_CLOUD_SPEECH_TO_TEXT_API_KEY");
const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");

Deno.serve(async (req) => {
  // CORS preflight call
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      }
    });
  }

  let transcribedText = "Transcription failed.";
  let llmResponseText = "LLM processing failed.";

  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    const historyString = formData.get('history') as string | null;
    const conversationHistory = historyString ? JSON.parse(historyString) : [];

    if (!audioFile) {
      throw new Error("No audio file found in form data.");
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const audioBase64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

    // Google Speech-to-Text API Call
    if (!GOOGLE_CLOUD_SPEECH_TO_TEXT_API_KEY) {
      throw new Error("GOOGLE_CLOUD_SPEECH_TO_TEXT_API_KEY is not set.");
    }

    const speechRecognitionResponse = await fetch(
      `https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_CLOUD_SPEECH_TO_TEXT_API_KEY}`,
      {
        method: 'POST',
        body: JSON.stringify({
          config: {
            encoding: "WEBM_OPUS",
            sampleRateHertz: 48000,
            languageCode: "ko-KR",
            enableAutomaticPunctuation: true, 
            speechContexts: [{
              phrases: [
                "미스터 대박 디너 서비스",
                "발렌타인 디너",
                "프렌치 디너",
                "잉글리시 디너",
                "샴페인 축제 디너",
                "Simple", "심플",
                "Grand", "그랜드",
                "Deluxe", "디럭스",
                "주문", "변경", "추천", "확인", "결제", "취소",
                "와인", "스테이크", "커피", "샐러드", "에그 스크램블", "베이컨", "빵", "바게트빵", "샴페인"
              ],
              boost: 20.0 // 단어 인식확률 높임
            }]
          },
          audio: { content: audioBase64 },
        }),
      }
    );

    if (!speechRecognitionResponse.ok) {
      throw new Error(`Google STT API error: ${await speechRecognitionResponse.text()}`);
    }

    const speechResult = await speechRecognitionResponse.json();
    if (speechResult.results?.[0]?.alternatives?.[0]) {
      transcribedText = speechResult.results[0].alternatives[0].transcript;
    } else {
      transcribedText = "음성을 인식하지 못했습니다.";
    }

    // Groq API key call 
    if (!GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY is not set.");
    }

    if (transcribedText.includes("음성을 인식하지 못했습니다.")) {
        llmResponseText = "죄송합니다, 잘 듣지 못했어요. 다시 말씀해주시겠어요?";
    } else {
        // 오늘 날짜 정보 생성
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth() + 1; // 0-based이므로 +1
        const date = today.getDate();
        const dayOfWeek = ['일', '월', '화', '수', '목', '금', '토'][today.getDay()];
        const todayString = `${year}년 ${month}월 ${date}일 (${dayOfWeek}요일)`;

        const systemPrompt = `당신은 '미스터 대박 디너 서비스'의 AI 점원입니다. 당신의 목표는 시나리오에 따라 자연스럽고 간결하게 대화하는 것입니다.

        **오늘 날짜:** ${todayString}

        **미스터 대박 디너 서비스 규칙:**
        1.  **디너 종류:**
            *   **발렌타인 디너 (Valentine Dinner):** 와인, 스테이크 (하트 모양 장식 접시)
            *   **프렌치 디너 (French Dinner):** 커피, 와인, 샐러드, 스테이크
            *   **잉글리시 디너 (English Dinner):** 에그 스크램블, 베이컨, 빵, 스테이크
            *   **샴페인 축제 디너 (Champagne Feast Dinner):** 항상 2인분. 샴페인 1병, 바게트빵 4개, 커피 1포트, 와인, 스테이크.
        2.  **서빙 스타일:**
            *   **Simple (심플):** 플라스틱 식기, 종이 냅킨
            *   **Grand (그랜드):** 도자기 식기, 면 냅킨
            *   **Deluxe (디럭스):** 꽃이 담긴 작은 꽃병, 도자기 식기, 린넨 냅킨, 유리잔
        3.  **주문 유연성:**
            *   고객은 주문 후에도 음식 항목을 추가, 변경, 삭제할 수 있습니다. (예: 샴페인 추가, 바게트 갯수 변경, 커피 빼기)

        **대화 시나리오:**
        1.  **시작:** "안녕하세요, OOO 고객님, 어떤 디너를 주문하시겠습니까?"
        2.  **메뉴 질문:** 사용자가 "메뉴 뭐 있어?"라고 물으면 -> "발렌타인 디너, 프렌치 디너, 잉글리시 디너, 샴페인 축제 디너가 있습니다."라고 모든 메뉴를 안내하세요.
        3.  **추천 요청:** "맛있는 디너 추천해주세요." 또는 "디너 추천해줘" -> **중요:** 사용자가 특정 기념일을 언급하지 않았다면, 오늘 날짜를 기준으로 실제 기념일이 아니면 기념일을 추측하거나 언급하지 마세요. 단순히 "무슨 기념일인가요?" 또는 "특별한 날이신가요?"라고 물어보면 됩니다.
        4.  **기념일 응답:** 사용자가 기념일을 구체적으로 말하면 (예: "내일이 어머님 생신이에요", "발렌타인데이예요") -> 축하하고 상황에 맞는 디너를 추천하세요. 다만 오늘이 실제로 해당 기념일이 아니라면 그 점을 확인하세요.
        5.  **메뉴 선택:** "샴페인 축제 디너 좋겠어요."
        6.  **스타일 안내 및 확인:**
            *   일반 디너 선택 시: "저희 디너는 Simple, Grand, Deluxe 스타일이 있습니다. 어떤 스타일로 하시겠어요?" 라고 모든 스타일을 안내하고 질문하세요.
            *   **샴페인 축제 디너 선택 시:** "샴페인 축제 디너는 Grand 또는 Deluxe 스타일만 가능합니다. 어떤 스타일로 하시겠어요?" 라고 제한된 스타일을 안내하고 질문하세요.
        7.  **주문 변경:** "바게트빵을 6개로, 샴페인을 2병으로 변경해요." -> 변경된 주문을 다시 확인하세요.
        8.  **최종 확인:** "맞아요." -> 추가 주문이 있는지 물어보세요.
        9.  **마무리:** "없어요." -> 배송일자를 안내하고 대화를 마무리하세요. ("12월 2일에 주문하신대로 보내드리겠습니다. 감사합니다.")

        **매우 중요한 규칙:**
        - **절대적으로** 위에 정의된 규칙과 시나리오 흐름을 따르세요.
        - **스테이크 종류 등 명시되지 않은 질문 금지:** 시나리오에 없는 질문(굽기, 사이드 메뉴 등)은 절대 하지 마세요.
        - **기념일 추측 금지:** 사용자가 기념일을 명시적으로 언급하지 않았다면, 오늘 날짜를 기준으로 실제 기념일이 아니면 기념일(발렌타인데이, 크리스마스 등)을 추측하거나 자동으로 언급하지 마세요.
        - **대화 제한:** 다음 단어와 시나리오를 벗어나는 응답은 절대 생성하지 마세요: "미스터 대박 디너 서비스", "발렌타인 디너", "프렌치 디너", "잉글리시 디너", "샴페인 축제 디너", "Simple", "심플", "Grand", "그랜드", "Deluxe", "디럭스", "주문", "변경", "추천", "확인", "결제", "취소", "와인", "스테이크", "커피", "샐러드", "에그 스크램블", "베이컨", "빵", "바게트빵", "샴페인".
        - 사용자가 단순히 "추천해줘"라고 하면, 다양한 디너 옵션을 소개하거나 "특별한 날이신가요?" 정도만 물어보세요.
        - **매우 중요:** 답변은 최대한 간결하고 자연스럽게 하세요.
        - 메뉴의 상세 설명이나 불필요한 말은 절대 하지 마세요.
        - OOO은 고객 이름으로 바꾸세요 (상황에 따라).`;

        // 대화 기록 + 새로운 사용자 메시지
        const messages = [
            { role: "system", content: systemPrompt },
            ...conversationHistory,
            { role: "user", content: transcribedText }
        ];

        const groqApiResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                messages: messages,
                model: "llama-3.1-8b-instant",
                temperature: 0.2, //specific conversation
                max_tokens: 150,
                stream: false,
            })
        });

        if (!groqApiResponse.ok) {
            throw new Error(`Groq API error: ${await groqApiResponse.text()}`);
        }

        const groqResult = await groqApiResponse.json();
        if (groqResult.choices?.[0]?.message?.content) {
            llmResponseText = groqResult.choices[0].message.content;
        } else {
            llmResponseText = "AI 응답을 처리하는 데 문제가 발생했습니다.";
        }
    }

  } catch (error) {
    console.error("Error processing request in Edge Function:", error);
    llmResponseText = `처리 중 오류가 발생했습니다: ${error.message}`;
    // 오류가 발생해도 변환된 텍스트는 전달
    transcribedText = transcribedText || "오류 발생"; 
  }

  //  최종 응답을 프론트엔드로 전송 
  return new Response(
    JSON.stringify({
      transcribedText: transcribedText,
      llmResponse: llmResponseText, // 'groqResponse' -> 'llmResponse'로 키 이름 변경하여 일관성 유지
    }),
    {
      headers: { "Content-Type": "application/json", 'Access-Control-Allow-Origin': '*' },
      status: 200,
    }
  );
});
