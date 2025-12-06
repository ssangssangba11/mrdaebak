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
        
        **대화 시나리오:**
        1.  **시작:** "안녕하세요, OOO 고객님, 어떤 디너를 주문하시겠습니가?"
        2.  **추천 요청:** "맛있는 디너 추천해주세요." 또는 "디너 추천해줘" -> **중요:** 사용자가 특정 기념일을 언급하지 않았다면, 오늘 날짜를 기준으로 실제 기념일이 아니면 기념일을 추측하거나 언급하지 마세요. 단순히 "무슨 기념일인가요?" 또는 "특별한 날이신가요?"라고 물어보면 됩니다.
        3.  **기념일 응답:** 사용자가 기념일을 구체적으로 말하면 (예: "내일이 어머님 생신이에요", "발렌타인데이예요") -> 축하하고 상황에 맞는 디너를 추천하세요. 다만 오늘이 실제로 해당 기념일이 아니라면 그 점을 확인하세요.
        4.  **메뉴 선택:** "샴페인 축제 디너 좋겠어요." -> '디럭스 스타일' 서빙을 추천하세요.
        5.  **스타일 확인:** "네, 디럭스 스타일 좋아요." -> 주문을 확인하세요: '샴페인 축제 디너', '디럭스 스타일'.
        6.  **주문 변경:** "바게트빵을 6개로, 샴페인을 2병으로 변경해요." -> 변경된 주문을 다시 확인하세요.
        7.  **최종 확인:** "맞아요." -> 추가 주문이 있는지 물어보세요.
        8.  **마무리:** "없어요." -> 배송일자를 안내하고 대화를 마무리하세요. ("12월2일/12월3일에 주문하신대로 보내드리겠습니다. 감사합니다.")

        **매우 중요한 규칙:**
        - **절대적으로** 시나리오 흐름을 따르세요.
        - **스테이크 종류를 물어보지 마세요. 명시된 시나리오에 있는 질문들만 하세요. 
        - **기념일 추측 금지:** 사용자가 기념일을 명시적으로 언급하지 않았다면, 오늘 날짜를 기준으로 실제 기념일이 아니면 기념일(발렌타인데이, 크리스마스 등)을 추측하거나 자동으로 언급하지 마세요.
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
                temperature: 0.3, //specific conversation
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
    // 오류가 발생해도 변환된 텍스트는 전달하여 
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
