import { useState, useCallback } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type IngestionStatus = 'idle' | 'loading' | 'success' | 'error';

export interface IngestionResult {
  status: IngestionStatus;
  message: string | null;
}

const INGESTION_ENDPOINT = 'http://localhost:8000/api/v1/ingestion';

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useIngestion() {
  const [status, setStatus] = useState<IngestionStatus>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const ingest = useCallback(async (files: File[]): Promise<void> => {
    if (files.length === 0) return;

    setStatus('loading');
    setMessage(null);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file, file.name));

      const response = await fetch(INGESTION_ENDPOINT, {
        method: 'POST',
        body: formData,
        // Do NOT set Content-Type — browser sets it with the correct boundary for multipart/form-data
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        throw new Error(
          errorBody
            ? `El servidor respondió con ${response.status}: ${errorBody}`
            : `Error del servidor: ${response.status}`
        );
      }

      const data = await response.json().catch(() => ({}));
      const successMsg =
        data?.message ?? data?.detail ?? `${files.length} archivo(s) procesado(s) correctamente.`;

      setStatus('success');
      setMessage(successMsg);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : 'Ocurrió un error desconocido durante la ingesta.';
      setStatus('error');
      setMessage(errorMsg);
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setMessage(null);
  }, []);

  return { status, message, ingest, reset };
}
