import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { reportUploadResults } from './useDocumentsAdmin';
import type { UploadResult } from '@/types/api';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const ok = (filename: string): UploadResult => ({ filename, accepted: true, error: null, document: null });
const ko = (filename: string, error: string | null): UploadResult => ({ filename, accepted: false, error, document: null });

// Regresión del bug del 25/11/2026: el aviso decía "undefined" y anunciaba como éxito archivos rechazados.
describe('reportUploadResults', () => {
  beforeEach(() => vi.clearAllMocks());

  it('nombra el archivo cuando se acepta uno solo', () => {
    reportUploadResults([ok('guia.md')]);
    expect(toast.success).toHaveBeenCalledWith('Documento "guia.md" enviado a procesamiento.');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('no cuenta los rechazados como éxito', () => {
    reportUploadResults([ok('a.md'), ok('b.md'), ko('c.exe', 'Formato no permitido')]);
    expect(toast.success).toHaveBeenCalledWith('2 documentos enviados a procesamiento.');
    expect(toast.error).toHaveBeenCalledWith('"c.exe" rechazado: Formato no permitido');
  });

  it('si todos se rechazan, no muestra ningún éxito y usa un mensaje por defecto', () => {
    reportUploadResults([ko('x.bin', null)]);
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith('"x.bin" rechazado: archivo no válido.');
  });
});
