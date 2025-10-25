import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { ChatMessage } from './types';
import { sendMessage, initChat } from './services/geminiService';
import ChatInput from './components/ChatInput';
import ChatMessageComponent from './components/ChatMessage';
import LoadingSpinner from './components/LoadingSpinner';
import type { Chat } from '@google/genai';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string>('');
  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const initializeChat = useCallback(async () => {
    try {
      const { chat, initialMessage } = await initChat();
      chatRef.current = chat;
      setMessages([initialMessage]);
    } catch (error) {
      console.error("Initialization failed:", error);
      setMessages([{
        role: 'model',
        text: '상담 세션을 시작하는데 문제가 발생했어요. 잠시 후 다시 시도해주세요.'
      }]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const formatConversation = () => {
    return messages.map(msg => {
      const prefix = msg.role === 'user' ? '학생:' : '선생님:';
      return `${prefix}\n${msg.text}\n`;
    }).join('\n');
  };
  
  const handleShare = async () => {
    if (messages.length === 0) return;
    const conversationText = formatConversation();
    const shareData = {
      title: '진로 상담 대화 내용',
      text: conversationText,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(conversationText);
        setToastMessage('대화 내용이 클립보드에 복사되었습니다.');
      } catch (error) {
        console.error('Failed to copy:', error);
        setToastMessage('복사에 실패했습니다.');
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    if (messages.length === 0) return;
    const conversationText = formatConversation();
    const blob = new Blob([conversationText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '진로상담_대화내용.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMessage('대화 내용이 파일로 저장되었습니다.');
  };

  const handleSendMessage = async () => {
    if (input.trim() === '' || isLoading || !chatRef.current) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const botResponse = await sendMessage(chatRef.current, input);
      const modelMessage: ChatMessage = { role: 'model', text: botResponse };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: ChatMessage = {
        role: 'model',
        text: '메시지를 처리하는 중 오류가 발생했습니다. 다시 시도해주세요.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      <header className="bg-white shadow-md p-4 flex items-center justify-between fixed top-0 w-full z-10">
        <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
            AI
            </div>
            <div>
            <h1 className="text-xl font-bold text-gray-800">진로 상담 선생님</h1>
            <p className="text-sm text-gray-500">마산중앙중학교 학생을 위한 AI 챗봇</p>
            </div>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2">
            <button onClick={handleShare} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors" aria-label="Share conversation">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
            </button>
            <button onClick={handlePrint} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors" aria-label="Print conversation">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
            </button>
            <button onClick={handleSave} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors" aria-label="Save conversation">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
            </button>
        </div>
      </header>
      
      <main ref={chatContainerRef} className="flex-grow pt-24 pb-28 px-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <ChatMessageComponent key={index} message={msg} />
        ))}
        {isLoading && messages.length > 0 && (
          <div className="flex justify-start">
            <div className="flex items-center space-x-2 bg-gray-200 text-gray-800 rounded-lg p-3 max-w-lg">
              <LoadingSpinner />
              <span>선생님이 생각 중...</span>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 p-4 fixed bottom-0 w-full">
        <ChatInput
          input={input}
          setInput={setInput}
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </footer>

      {toastMessage && (
        <div className="fixed bottom-24 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg animate-fade-in-out">
            {toastMessage}
        </div>
      )}
    </div>
  );
};

export default App;
