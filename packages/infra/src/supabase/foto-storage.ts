import type { SupabaseClient } from '@supabase/supabase-js';
import type { FotoStorage, ImagemEnviada } from '@vanguard-camp/application';
import { FotoRef } from '@vanguard-camp/domain';
import sharp from 'sharp';
import { ErroDeInfra } from './erro';

export const BUCKET_FOTOS = 'fotos';
/** Lado maior da foto guardada (px). Suficiente para o rosto na tela do admin. */
export const LADO_MAXIMO_PX = 800;
/** Validade da URL assinada (segundos): curta, a foto nunca fica em URL permanente. */
export const VALIDADE_URL_SEGUNDOS = 60;

export class SupabaseFotoStorage implements FotoStorage {
  constructor(private readonly db: SupabaseClient) {}

  async salvar(campeonatoId: string, inscricaoId: string, imagem: ImagemEnviada): Promise<FotoRef> {
    // `rotate()` aplica a orientação EXIF; o re-encode em webp descarta os metadados (ex.: GPS).
    const redimensionada = await sharp(imagem.bytes)
      .rotate()
      .resize(LADO_MAXIMO_PX, LADO_MAXIMO_PX, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    const caminho = `${campeonatoId}/${inscricaoId}.webp`;
    const { error } = await this.db.storage
      .from(BUCKET_FOTOS)
      .upload(caminho, redimensionada, { contentType: 'image/webp', upsert: true });
    if (error) throw new ErroDeInfra('enviar foto', error);
    return FotoRef.criar(caminho);
  }

  async urlAssinada(foto: FotoRef): Promise<string> {
    const { data, error } = await this.db.storage
      .from(BUCKET_FOTOS)
      .createSignedUrl(foto.caminho, VALIDADE_URL_SEGUNDOS);
    if (error) throw new ErroDeInfra('assinar URL da foto', error);
    return data.signedUrl;
  }

  async remover(foto: FotoRef): Promise<void> {
    const { error } = await this.db.storage.from(BUCKET_FOTOS).remove([foto.caminho]);
    if (error) throw new ErroDeInfra('remover foto', error);
  }
}
