import type { FotoRef } from '@vanguard-camp/domain';

export interface ImagemEnviada {
  bytes: Uint8Array;
  /** Tipo MIME informado no envio (jpg, png ou webp). */
  tipo: string;
}

/** Armazenamento privado das fotos: só URL assinada de curta duração é exposta. */
export interface FotoStorage {
  /** Redimensiona (no adaptador real) e guarda a foto do atleta. */
  salvar(campeonatoId: string, inscricaoId: string, imagem: ImagemEnviada): Promise<FotoRef>;
  urlAssinada(foto: FotoRef): Promise<string>;
  remover(foto: FotoRef): Promise<void>;
}
