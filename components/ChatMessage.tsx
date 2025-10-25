import React from 'react';
import type { ChatMessage } from '../types';

interface ChatMessageProps {
  message: ChatMessage;
}

const ChatMessageComponent: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  const wrapperClasses = `flex ${isUser ? 'justify-end' : 'justify-start'}`;
  const bubbleClasses = `chat-bubble max-w-lg lg:max-w-xl px-4 py-3 rounded-2xl shadow ${isUser ? 'bg-indigo-500 text-white user-bubble' : 'bg-white text-gray-800 model-bubble'}`;
  
  const formattedText = message.text.split('\n').map((line, index) => (
    <p key={index} className="mb-2 last:mb-0">{line || '\u00A0'}</p>
  ));

  return (
    <div className={wrapperClasses}>
      <div className="flex items-start gap-2.5">
        {!isUser && (
           <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0 print:hidden">
            AI
          </div>
        )}
        <div className={bubbleClasses}>
          <div className="prose prose-sm text-inherit leading-relaxed">
            {formattedText}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessageComponent;
