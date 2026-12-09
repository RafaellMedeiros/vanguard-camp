import { describe, expect, it } from 'vitest';
import { Inscricao } from './inscricao';
import { dadosAdulto, dadosMenor } from './inscricao.fixtures';

const agora = new Date('2026-12-10T12:00:00Z');

/** Extrai o estado público (o que o banco guarda) de uma inscrição. */
const estadoDe = (i: Inscricao) => ({ ...i });

describe('Inscricao.reconstituir', () => {
  it('reconstrói uma inscrição pendente idêntica à original', () => {
    const original = Inscricao.criar(dadosAdulto());
    const copia = Inscricao.reconstituir(estadoDe(original));
    expect(copia).toEqual(original);
    expect(copia.estaAtiva()).toBe(true);
  });

  it('preserva responsável, recusa, motivo e autor da última alteração', () => {
    const original = Inscricao.criar(dadosMenor()).recusar(
      'Foto ilegível',
      'admin@vanguard',
      agora,
    );
    const copia = Inscricao.reconstituir(estadoDe(original));
    expect(copia).toEqual(original);
    expect(copia.status.valor).toBe('recusada');
    expect(copia.motivoRecusa).toBe('Foto ilegível');
    expect(copia.responsavel?.nome.valor).toBe('Ana Souza');
    expect(copia.alteradaPor).toBe('admin@vanguard');
  });

  it('a cópia continua sendo um agregado funcional (transições valem)', () => {
    const copia = Inscricao.reconstituir(estadoDe(Inscricao.criar(dadosAdulto())));
    expect(copia.aprovar('admin', agora).status.valor).toBe('aprovada');
  });
});
