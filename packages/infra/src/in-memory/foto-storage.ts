import type { FotoStorage, ImagemEnviada } from '@vanguard-camp/application';
import { FotoRef } from '@vanguard-camp/domain';

export class InMemoryFotoStorage implements FotoStorage {
  private readonly arquivos = new Map<string, ImagemEnviada>();
  /** Caminhos enviados, na ordem (para os testes inspecionarem). */
  readonly enviadas: string[] = [];
  /** Caminhos removidos, na ordem. */
  readonly removidas: string[] = [];

  async salvar(campeonatoId: string, inscricaoId: string, imagem: ImagemEnviada): Promise<FotoRef> {
    const caminho = `${campeonatoId}/${inscricaoId}.webp`;
    this.arquivos.set(caminho, imagem);
    this.enviadas.push(caminho);
    return FotoRef.criar(caminho);
  }

  async urlAssinada(foto: FotoRef): Promise<string> {
    if (!this.arquivos.has(foto.caminho)) throw new Error(`Foto não encontrada: ${foto.caminho}`);
    return `https://fotos.fake/${foto.caminho}?assinada=1`;
  }

  async remover(foto: FotoRef): Promise<void> {
    if (this.arquivos.delete(foto.caminho)) this.removidas.push(foto.caminho);
  }

  existe(foto: FotoRef): boolean {
    return this.arquivos.has(foto.caminho);
  }
}
