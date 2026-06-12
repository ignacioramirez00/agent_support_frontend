import React, { useState, useRef, useCallback } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import { currentUser, tickets, supportedFileTypes } from '../data/mockData';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SelectedFile {
  file: File;
  id: string; // unique key per entry
}

interface FileError {
  fileName: string;
  reason: 'invalid-type' | 'size-exceeded' | 'duplicate';
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['pdf', 'txt', 'json', 'md']);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getExtension(name: string): string {
  return name.split('.').pop()?.toLowerCase() ?? '';
}

function formatSize(bytes: number): string {
  if (bytes < 1000) {
    return `${bytes} B`;
  }
  const kb = bytes / 1000;
  if (kb < 1000) {
    return `${kb.toFixed(2)} KB`;
  }
  const mb = kb / 1000;
  return `${mb.toFixed(2)} MB`;
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

// ─── Props ────────────────────────────────────────────────────────────────────

export interface SidebarProps {
  readonly activeTicketId?: string;
  readonly onNewTicket?: () => void;
  readonly onSelectTicket?: (id: string) => void;
  /** Called when the user confirms ticket creation */
  readonly onCreateTicket?: (files: File[]) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

const Sidebar: React.FC<SidebarProps> = ({
  activeTicketId,
  onNewTicket,
  onSelectTicket,
  onCreateTicket,
}) => {
  // Creation mode state
  const [isCreating, setIsCreating] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [errors, setErrors] = useState<FileError[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Validation & merging ────────────────────────────────────────────────────

  const processIncomingFiles = useCallback(
    (incoming: FileList | File[]) => {
      const newErrors: FileError[] = [];
      const toAdd: SelectedFile[] = [];
      const existingNames = new Set(selectedFiles.map((sf) => sf.file.name));

      Array.from(incoming).forEach((file) => {
        const ext = getExtension(file.name);

        if (!ALLOWED_EXTENSIONS.has(ext)) {
          newErrors.push({ fileName: file.name, reason: 'invalid-type' });
          return;
        }
        if (file.size > MAX_FILE_SIZE_BYTES) {
          newErrors.push({ fileName: file.name, reason: 'size-exceeded' });
          return;
        }
        if (existingNames.has(file.name)) {
          newErrors.push({ fileName: file.name, reason: 'duplicate' });
          return;
        }

        existingNames.add(file.name);
        toAdd.push({ file, id: uid() });
      });

      setErrors(newErrors);
      setSelectedFiles((prev) => [...prev, ...toAdd]);
    },
    [selectedFiles],
  );

  // ── Drag & Drop handlers ────────────────────────────────────────────────────

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isCreating) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (!isCreating) return;
    if (e.dataTransfer.files.length > 0) {
      processIncomingFiles(e.dataTransfer.files);
    }
  };

  // ── Manual file input ───────────────────────────────────────────────────────

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processIncomingFiles(e.target.files);
    }
    // Reset so the same file can be re-added after being removed
    e.target.value = '';
  };

  const openFilePicker = () => {
    if (isCreating) fileInputRef.current?.click();
  };

  // ── Actions ─────────────────────────────────────────────────────────────────

  const handleNewFile = () => {
    setIsCreating(true);
    setSelectedFiles([]);
    setErrors([]);
    onNewTicket?.();
  };

  const handleRemoveFile = (id: string) => {
    setSelectedFiles((prev) => prev.filter((sf) => sf.id !== id));
  };

  const handleCancel = () => {
    setIsCreating(false);
    setSelectedFiles([]);
    setErrors([]);
    setIsDraggingOver(false);
  };

  const handleCreate = () => {
    if (selectedFiles.length === 0) return;
    onCreateTicket?.(selectedFiles.map((sf) => sf.file));
    handleCancel();
  };

  // ── Error label helper ───────────────────────────────────────────────────────

  const errorLabel = (reason: FileError['reason'], fileName: string): string => {
    switch (reason) {
      case 'invalid-type':
        return `"${fileName}" — tipo de archivo no soportado. Permitidos: pdf, txt, json, md.`;
      case 'size-exceeded':
        return `"${fileName}" — el archivo excede el límite de ${MAX_FILE_SIZE_MB} MB.`;
      case 'duplicate':
        return `"${fileName}" — ya ha sido agregado.`;
    }
  };

  // ── Drop-zone classes ────────────────────────────────────────────────────────

  const dropZoneClasses = [
    'border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all',
    isCreating
      ? isDraggingOver
        ? 'border-primary bg-primary/10 scale-[1.02] shadow-md cursor-copy'
        : 'border-primary/60 bg-surface-container-low/70 hover:border-primary cursor-pointer'
      : 'border-outline-variant/30 bg-surface-container-low/50 hover:border-primary/50 group cursor-pointer',
  ].join(' ');

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <aside className="border-r border-outline-variant w-80 hidden lg:flex flex-col pt-8 pb-8 px-4 overflow-y-auto bg-surface-container-lowest">

      {/* Active session block */}
      <div className="mb-8">
        <h3
          className="text-[11px] text-on-surface-variant opacity-60 mb-4 px-2 uppercase tracking-widest"
          style={{ fontFamily: 'Geist, monospace', fontWeight: 600 }}
        >
          Sesión Activa
        </h3>

        <div className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-xl shadow-sm mb-4 border border-outline-variant/20">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.agentName}
            className="w-10 h-10 rounded-full bg-secondary-container object-cover flex-shrink-0"
          />
          <div>
            <p className="font-bold text-primary">{currentUser.role}</p>
            <p className="text-xs text-on-surface-variant">{currentUser.agentName}</p>
          </div>
        </div>

        <button
          onClick={handleNewFile}
          id="new-ticket-btn"
          disabled={isCreating}
          className="w-full bg-primary text-on-primary py-3 rounded-full font-bold shadow-sm hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
          Nuevo Archivo
        </button>
      </div>

      {/* File drop zone */}
      <div className="mb-4 px-2">
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.txt,.json,.md"
          className="hidden"
          onChange={handleInputChange}
          aria-label="Seleccionar archivos para subir"
        />

        <div
          className={dropZoneClasses}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={openFilePicker}
          role={isCreating ? 'button' : undefined}
          aria-label={isCreating ? 'Arrastra los archivos aquí o haz clic para buscar' : undefined}
        >
          <span
            className={`material-symbols-outlined transition-colors ${
              isCreating ? 'text-primary' : 'text-primary opacity-70 group-hover:opacity-100'
            }`}
            style={{ fontSize: '24px' }}
          >
            {isDraggingOver ? 'file_download' : 'upload_file'}
          </span>

          <div className="text-center">
            <p className="text-[11px] font-bold text-on-surface-variant leading-tight">
              {isDraggingOver ? 'Suelta para subir' : 'Click para seleccionar archivos'}
            </p>
            <p className="text-[11px] text-on-surface-variant">
              {isCreating ? (
                <>o <span className="text-primary font-semibold">busca</span></>
              ) : (
                <>o <span className="text-primary">buscar</span></>
              )}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-1 mt-1">
            {supportedFileTypes.map((ft) => (
              <span
                key={ft}
                className="text-[9px] px-1.5 py-0.5 bg-surface-container-lowest border border-outline-variant rounded text-secondary"
                style={{ fontFamily: 'Geist, monospace', fontWeight: 600 }}
              >
                {ft}
              </span>
            ))}
          </div>

          {isCreating && (
            <p className="text-[9px] text-on-surface-variant/50 mt-0.5">
              Máx. {MAX_FILE_SIZE_MB} MB por archivo
            </p>
          )}
        </div>

        {/* Validation errors */}
        {errors.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1" role="alert">
            {errors.map((err, i) => (
              <li
                key={i}
                className="flex items-start gap-1.5 text-[10px] text-error leading-tight px-1"
              >
                <span className="material-symbols-outlined flex-shrink-0" style={{ fontSize: '13px' }}>
                  error
                </span>
                <span>{errorLabel(err.reason, err.fileName)}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Selected file list */}
        {selectedFiles.length > 0 && (
          <ul className="mt-3 flex flex-col gap-1.5" aria-label="Selected files">
            {selectedFiles.map(({ file, id }) => (
              <li
                key={id}
                className="flex items-center gap-2 px-2 py-1.5 bg-surface-container-low rounded-lg border border-outline-variant/30 group"
              >
                <span
                  className="material-symbols-outlined text-secondary flex-shrink-0"
                  style={{ fontSize: '14px' }}
                >
                  description
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-on-surface truncate">{file.name}</p>
                  <p className="text-[10px] text-on-surface-variant">{formatSize(file.size)}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleRemoveFile(id); }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 text-on-surface-variant hover:text-error"
                  aria-label={`Eliminar ${file.name}`}
                  title="Eliminar archivo"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Creation mode actions */}
        {isCreating && (
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleCreate}
              disabled={selectedFiles.length === 0}
              className="flex-1 bg-primary text-on-primary text-xs py-2 rounded-full font-bold shadow-sm hover:opacity-90 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>check</span>
              Crear Ticket
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 bg-surface-container-high text-on-surface-variant text-xs py-2 rounded-full font-semibold hover:bg-surface-container-highest active:scale-95 transition-all flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>close</span>
              Cancelar
            </button>
          </div>
        )}
      </div>

      {/* Ticket list */}
      <nav className="flex flex-col gap-1">
        {tickets.map((ticket) => {
          const isActive = ticket.id === activeTicketId;
          return (
            <button
              key={ticket.id}
              onClick={() => onSelectTicket?.(ticket.id)}
              className={`flex flex-col gap-1 p-3 w-full text-left transition-all rounded-r-lg ${
                isActive
                  ? 'text-primary font-bold border-r-2 border-primary bg-secondary-container/30'
                  : 'text-secondary hover:bg-surface-container-high'
              }`}
            >
              <span
                className="text-xs opacity-70"
                style={{ fontFamily: 'Geist, monospace', fontWeight: 600 }}
              >
                #{ticket.id} • {ticket.status === 'Active' ? 'Activo' : ticket.status === 'Resolved' ? 'Resuelto' : ticket.status}
              </span>
              <span className="truncate text-sm">{ticket.title}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
