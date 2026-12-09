import { ImagemInvalida } from '../erros';
import type { ImagemEnviada } from '../ports';

export const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function validarImagem(imagem: ImagemEnviada): void {
  if (!(TIPOS_FOTO as readonly string[]).includes(imagem.tipo))
    throw new ImagemInvalida('use jpg, png ou webp');
  if (imagem.bytes.byteLength === 0) throw new ImagemInvalida('arquivo vazio');
  if (imagem.bytes.byteLength > TAMANHO_MAXIMO_FOTO) throw new ImagemInvalida('máximo de 5 MB');
}
