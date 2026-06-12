import React, { useEffect, useRef, useState } from 'react';
import { useChat, LOADING_STEPS } from '../hooks/useChat';
import { useIngestion } from '../hooks/useIngestion';
import MessageBubble from './MessageBubble';
import { activeTicket } from '../data/mockData';

interface ChatPanelProps {
  ticketFiles?: File[];
  onRemoveFile?: (name: string) => void;
  onClearFiles?: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ ticketFiles = [], onRemoveFile }) => {
  const { messages, inputValue, textareaRef, handleSend, handleTextareaInput, isLoading, loadingStep, addBotMessage } = useChat();
  const { status: ingestionStatus, message: ingestionMessage, ingest, reset: resetIngestion } = useIngestion();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasGreetedRef = useRef(false);
  const [firstSession, setFirstSession] = useState(false);

  // Trigger bot greeting when ingestion is successful (strictly once)
  useEffect(() => {
    if (ingestionStatus === 'success' && (!firstSession)) {
      setFirstSession(true);
      if (!hasGreetedRef.current) {
        hasGreetedRef.current = true;
        // Bot greets the user
        addBotMessage("¡Hola! Soy tu agente de soporte técnico. He procesado e indexado los nuevos documentos correctamente. Estoy aquí para ayudarte a solucionar cualquier problema técnico o responder dudas basadas en esta información. ¿En qué te puedo colaborar?");
      }
    } else if (ingestionStatus === 'idle' || ingestionStatus === 'loading') {
      hasGreetedRef.current = false;
    }
  }, [ingestionStatus, addBotMessage]);

  // Auto-reset ingestion status after showing success for 3 seconds
  useEffect(() => {
    if (ingestionStatus === 'success') {
      const timer = setTimeout(() => resetIngestion(), 3000);
      return () => clearTimeout(timer);
    }
  }, [ingestionStatus, resetIngestion]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <main className="flex-1 flex flex-col relative bg-surface overflow-hidden">

      {/* Sticky chat header */}
      <div className="px-8 py-4 border-b border-outline-variant bg-surface-bright/50 glass-effect sticky top-0 z-20 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-lg text-primary" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Ticket #{activeTicket.id}: {activeTicket.title}
          </h2>
          <p className="text-sm text-on-surface-variant">
            Plataforma: {activeTicket.platform} • Servicio: {activeTicket.service}
          </p>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 technical-scroll">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="flex items-start gap-4 max-w-4xl ml-auto flex-row-reverse animate-pulse">
            {/* Avatar */}
            <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm bg-primary-container text-on-primary shadow-sm">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>support_agent</span>
            </div>

            {/* Bubble */}
            <div className="flex-1 text-right">
              <div className="flex items-baseline gap-2 mb-1 flex-row-reverse">
                <span className="font-bold text-sm text-primary">Bot de Soporte</span>
                <span className="text-xs text-on-surface-variant">Procesando</span>
              </div>

              <div className="p-4 border border-outline-variant text-on-surface text-left rounded-xl rounded-tr-none bg-surface-container-low shadow-sm inline-flex items-center gap-3">
                {/* Dots indicator */}
                <div className="flex items-center gap-1.5 py-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary/70 animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-primary/70 animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-primary/70 animate-bounce"></span>
                </div>
                <span className="text-sm text-on-surface-variant font-medium select-none transition-all duration-300">
                  {LOADING_STEPS[loadingStep]}
                </span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-6 bg-surface border-t border-outline-variant">
        <div className="max-w-5xl mx-auto flex flex-col gap-3">
          {/* Attached files chips */}
          {ticketFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 px-1">
              {ticketFiles.map((file) => (
                <span
                  key={file.name}
                  className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 bg-primary/10 border border-primary/30 text-primary rounded-full font-semibold"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>description</span>
                  {file.name}
                  <button
                    onClick={() => onRemoveFile?.(file.name)}
                    aria-label={`Eliminar ${file.name}`}
                    className="hover:text-error transition-colors ml-0.5"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>close</span>
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-1">
              {/* Ingestion button */}
              <button
                id="ingest-documents-btn"
                onClick={() => ingest(ticketFiles)}
                disabled={ticketFiles.length === 0 || ingestionStatus === 'loading'}
                title={ticketFiles.length === 0 ? 'Agrega archivos en la barra lateral primero' : 'Enviar archivos al pipeline de ingesta'}
                className={[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95',
                  ingestionStatus === 'success'
                    ? 'bg-green-600/90 text-white cursor-default'
                    : ingestionStatus === 'error'
                    ? 'bg-error/90 text-white hover:bg-error'
                    : ticketFiles.length === 0
                    ? 'bg-surface-container-high text-on-surface-variant cursor-not-allowed opacity-50'
                    : 'bg-primary text-on-primary hover:opacity-90',
                ].join(' ')}
              >
                {ingestionStatus === 'loading' && (
                  <span className="material-symbols-outlined animate-spin" style={{ fontSize: '14px' }}>progress_activity</span>
                )}
                {ingestionStatus === 'success' && (
                  <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>check_circle</span>
                )}
                {ingestionStatus === 'error' && (
                  <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>error</span>
                )}
                {(ingestionStatus === 'idle' || ingestionStatus === 'error') && (
                  <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>cloud_upload</span>
                )}
                {ingestionStatus === 'loading'
                  ? 'Procesando...'
                  : ingestionStatus === 'success'
                  ? '¡Procesado!'
                  : 'Procesar Documentos'
                }
              </button>

              {ticketFiles.length > 0 && ingestionStatus === 'idle' && (
                <span className="text-[10px] text-on-surface-variant">
                  {ticketFiles.length} {ticketFiles.length > 1 ? 'archivos listos' : 'archivo listo'}
                </span>
              )}
            </div>

            {/* Ingestion feedback message */}
            {ingestionMessage && (ingestionStatus === 'success' || ingestionStatus === 'error') && (
              <p
                className={`text-[11px] px-1 leading-tight ${
                  ingestionStatus === 'success' ? 'text-green-600' : 'text-error'
                }`}
                role="status"
              >
                {ingestionMessage}
              </p>
            )}
          </div>

          {/* Textarea + send */}
          <div className="relative group">
            <textarea
              ref={textareaRef}
              id="chat-input"
              value={inputValue}
              onChange={handleTextareaInput}
              placeholder="Escribe tu mensaje aquí..."
              rows={2}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-4 pr-16 focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all resize-none shadow-sm text-on-surface placeholder:text-outline text-sm"
            />
            <button
              onClick={handleSend}
              aria-label="Enviar mensaje"
              className="absolute right-4 bottom-4 bg-primary text-on-primary p-2 rounded-lg hover:opacity-90 active:scale-95 transition-all flex items-center justify-center"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>send</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ChatPanel;
