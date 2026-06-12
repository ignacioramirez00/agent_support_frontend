import { useState, useCallback, useRef, useEffect } from 'react';
import { messages as initialMessages } from '../data/mockData';
import type { Message } from '../components/MessageBubble';

export interface UseChatReturn {
  messages: Message[];
  inputValue: string;
  setInputValue: (v: string) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  handleSend: () => void;
  handleTextareaInput: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  isLoading: boolean;
  loadingStep: number;
  addBotMessage: (content: string) => void;
}

export const LOADING_STEPS = [
  'Buscando consulta...',
  'Validando con documentación...',
  'Verificando y procesando respuesta...'
];


const getFormattedTime = (): string => {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm}`;
};

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < 2) {
          return prev + 1;
        }
        return prev;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoading]);


  const handleTextareaInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  }, []);

  const handleSend = useCallback(() => {
    const text = inputValue.trim();
    if (!text) return;

    // 1. Add user message (left side, role: 'user')
    const userMsg: Message = {
      id: Date.now().toString() + '-user',
      author: 'Ignacio Ramirez',
      initials: 'IR',
      timestamp: getFormattedTime(),
      role: 'user',
      content: text,
      codeBlock: null,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    setIsLoading(true);
    setLoadingStep(0);

    // 2. Perform HTTP POST call to localhost webhook to get bot response
    fetch('http://localhost:5678/webhook-test/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: text,
        user_id: 'ignacio ramirez',
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        const responseText = data.respuesta || data.mensaje || 'No se recibió ningún mensaje de respuesta.';
        let codeBlockContent: string | null = null;
        let suffixContent: string | undefined = undefined;

        if (data.fuentes) {
          codeBlockContent = typeof data.fuentes === 'string'
            ? data.fuentes
            : JSON.stringify(data.fuentes, null, 2);
        }

        if (data.confianza || data.session_id) {
          const confidencePart = data.confianza ? `Confianza: ${data.confianza}` : '';
          const fallbackPart = data.fallback_triggered !== undefined ? ` | Fallback: ${data.fallback_triggered ? 'Sí' : 'No'}` : '';
          const sessionPart = data.session_id ? ` | Sesión: ${data.session_id}` : '';
          suffixContent = `${confidencePart}${fallbackPart}${sessionPart}`.trim();
          if (suffixContent.startsWith('|')) {
            suffixContent = suffixContent.slice(1).trim();
          }
        }

        const botMsg: Message = {
          id: Date.now().toString() + '-bot',
          author: 'Bot de Soporte',
          initials: '🤖',
          timestamp: getFormattedTime(),
          role: 'agent',
          content: responseText,
          codeBlock: codeBlockContent,
          codeBlockSuffix: suffixContent,
        };
        setMessages((prev) => [...prev, botMsg]);
      })
      .catch((err) => {
        const errorMsg: Message = {
          id: Date.now().toString() + '-bot',
          author: 'Bot de Soporte',
          initials: '🤖',
          timestamp: getFormattedTime(),
          role: 'agent',
          content: `Error al obtener respuesta del bot: ${err.message}`,
          codeBlock: null,
        };
        setMessages((prev) => [...prev, errorMsg]);
      })
      .finally(() => {
        setIsLoading(false);
        setLoadingStep(0);
      });
  }, [inputValue]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        handleSend();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleSend]);

  const addBotMessage = useCallback((content: string) => {
    const botMsg: Message = {
      id: Date.now().toString() + '-bot-manual',
      author: 'Bot de Soporte',
      initials: '🤖',
      timestamp: getFormattedTime(),
      role: 'agent',
      content,
      codeBlock: null,
    };
    setMessages((prev) => [...prev, botMsg]);
  }, []);

  return { messages, inputValue, setInputValue, textareaRef, handleSend, handleTextareaInput, isLoading, loadingStep, addBotMessage };
}
