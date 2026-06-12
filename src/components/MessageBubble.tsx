import React from 'react';

export interface Message {
  readonly id: string;
  readonly author: string;
  readonly initials: string;
  readonly timestamp: string;
  readonly role: 'user' | 'agent';
  readonly content: string;
  readonly codeBlock: string | null;
  readonly codeBlockSuffix?: string;
}

export interface MessageBubbleProps {
  readonly message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isAgent = message.role === 'agent';

  return (
    <div className={`flex items-start gap-4 max-w-4xl ${isAgent ? 'ml-auto flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm ${
          isAgent ? 'bg-primary-container text-on-primary' : 'bg-secondary-container text-on-secondary-container'
        }`}
      >
        {isAgent
          ? <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>support_agent</span>
          : <span>{message.initials}</span>
        }
      </div>

      {/* Bubble */}
      <div className={`flex-1 ${isAgent ? 'text-right' : ''}`}>
        <div className={`flex items-baseline gap-2 mb-1 ${isAgent ? 'flex-row-reverse' : ''}`}>
          <span className={`font-bold text-sm ${isAgent ? 'text-primary' : 'text-on-surface'}`}>{message.author}</span>
          <span className="text-xs text-on-surface-variant">{message.timestamp}</span>
        </div>

        <div
          className={`p-4 border border-outline-variant text-on-surface text-left ${
            isAgent
              ? 'rounded-xl rounded-tr-none shadow-sm bg-surface-container-low'
              : 'rounded-xl rounded-tl-none bg-secondary-container'
          }`}
        >
          <p className={message.codeBlock ? 'mb-4' : ''}>{message.content}</p>

          {message.codeBlock && (
            <>
              <div className="bg-tertiary-fixed p-4 rounded-lg overflow-x-auto technical-scroll border border-outline-variant/30 mb-4">
                <pre className="text-tertiary text-sm font-mono whitespace-pre-wrap leading-relaxed">
                  <code>
                    {message.codeBlock.split('\n').map((line, i) => {
                      if (line.startsWith('[ERROR]')) return (
                        <React.Fragment key={i}>
                          <span className="text-primary-container font-bold">[ERROR]</span>
                          {line.replace('[ERROR]', '')}{'\n'}
                        </React.Fragment>
                      );
                      if (line.includes('--- ERROR 500')) return (
                        <React.Fragment key={i}>
                          <span className="text-error font-bold">{line}</span>{'\n'}
                        </React.Fragment>
                      );
                      return <React.Fragment key={i}>{line}{'\n'}</React.Fragment>;
                    })}
                  </code>
                </pre>
              </div>
              {message.codeBlockSuffix && <p>{message.codeBlockSuffix}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
