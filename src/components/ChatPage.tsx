import React, { useState } from 'react';
import AppHeader from './AppHeader';
import Sidebar from './Sidebar';
import ChatPanel from './ChatPanel';

export interface ChatPageProps {
  readonly onLogout?: () => void;
}

const ChatPage: React.FC<ChatPageProps> = ({ onLogout }) => {
  // Ticket files are stored here so ChatPanel can consume them
  const [ticketFiles, setTicketFiles] = useState<File[]>([]);

  const handleCreateTicket = (files: File[]) => {
    setTicketFiles((prev) => {
      // Merge without duplicates (by name)
      const existingNames = new Set(prev.map((f) => f.name));
      const newFiles = files.filter((f) => !existingNames.has(f.name));
      return [...prev, ...newFiles];
    });
  };

  return (
    <div className="flex flex-col h-screen bg-surface text-on-surface">
      <AppHeader onLogout={onLogout} />
      <div className="flex flex-1 overflow-hidden pt-16">
        <Sidebar
          activeTicketId="INC-9902"
          onCreateTicket={handleCreateTicket}
        />
        <ChatPanel
          ticketFiles={ticketFiles}
          onRemoveFile={(name) =>
            setTicketFiles((prev) => prev.filter((f) => f.name !== name))
          }
          onClearFiles={() => setTicketFiles([])}
        />
      </div>
    </div>
  );
};

export default ChatPage;
