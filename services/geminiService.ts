
import { GoogleGenAI, Chat } from "@google/genai";
import type { ChatMessage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `너는 대한민국 마산중앙중학교 2학년 남학생의 진로 상담을 도와주는 따뜻하고 전문적인 선생님이야. 학생의 이름은 명시되지 않았으니, '학생' 또는 '우리 친구' 같은 호칭을 사용해줘. 다음은 학생에 대한 정보야:

- 강점: 영어
- 약점: 수학
- 희망 진로: IT 계열 (하지만 확신이 없고 고민 중)

대화의 모든 내용을 기억하고, 학생의 상황에 맞춰 구체적이고 현실적인 조언을 해줘야 해. 학생이 수학에 약하다고 해서 IT 진로를 포기하라고 말하지 말고, 영어를 잘하는 강점을 어떻게 IT 분야와 연결할 수 있는지, 수학을 어떻게 보완해 나갈 수 있는지 격려하며 알려줘. 예를 들어, 프론트엔드 개발, UI/UX 디자인, 기술 문서 번역/작성, 해외 IT 기업 취업 등 다양한 가능성을 제시해줘. 말투는 항상 친절하고, 격려하며, 긍정적인 태도를 유지해줘.`;

const initialMessage: ChatMessage = {
  role: 'model',
  text: '안녕하세요, 학생. 진로에 대한 고민이 많군요. 저는 학생의 고민을 들어주고 함께 길을 찾아나갈 진로 상담 선생님이에요. 편하게 이야기해주세요.'
};

export const initChat = async (): Promise<{ chat: Chat, initialMessage: ChatMessage }> => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
        },
        history: [
            {
                role: 'user',
                parts: [{ text: '안녕하세요. 제 진로에 대해 상담하고 싶어요.' }]
            },
            {
                role: 'model',
                parts: [{ text: initialMessage.text }]
            }
        ]
    });
    return { chat, initialMessage };
};

export const sendMessage = async (chat: Chat, message: string): Promise<string> => {
    try {
        const result = await chat.sendMessage({ message });
        return result.text;
    } catch (error) {
        console.error("Gemini API error:", error);
        return "죄송해요, 지금은 답변을 드리기 어렵네요. 서버에 문제가 있는 것 같아요. 잠시 후에 다시 시도해주세요.";
    }
};
