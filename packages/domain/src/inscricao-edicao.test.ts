import { describe, expect, it } from 'vitest';
import { DataNascimento } from './data-nascimento';
import { ResponsavelObrigatorio } from './erros';
import { FotoRef, Inscricao } from './inscricao';
import { Faixa } from './listas-fechadas';
import { Peso } from './peso';
import { Email, NomeCompleto } from './texto';
import {
  campeonatoFixture,
  dadosMenor,
  inscricaoAdulto,
  responsavelFixture,
} from './inscricao.fixtures';

const ctx = {
  campeonato: campeonatoFixture(),
  alteradaPor: 'admin-1',
  agora: new Date('2026-12-12T09:00:00Z'),
};

describe('editar', () => {
  it('altera campos, mantém o resto e registra quem/quando', () => {
    const i = inscricaoAdulto().editar({ faixa: Faixa.criar('roxa'), peso: Peso.criar(80) }, ctx);
    expect(i.faixa.valor).toBe('roxa');
    expect(i.peso.kg).toBe(80);
    expect(i.nome.valor).toBe('João da Silva');
    expect(i.alteradaPor).toBe('admin-1');
    expect(i.alteradaEm).toEqual(ctx.agora);
    expect(i.criadaEm).toEqual(new Date('2026-12-09T15:00:00Z'));
  });

  it('não muda o status nem o motivo da recusa', () => {
    const recusada = inscricaoAdulto().recusar(
      'Foto ilegível',
      'a',
      new Date('2026-12-10T00:00:00Z'),
    );
    const i = recusada.editar({ nome: NomeCompleto.criar('João Pereira') }, ctx);
    expect(i.status.valor).toBe('recusada');
    expect(i.motivoRecusa).toBe('Foto ilegível');
  });

  it('e-mail pode ser trocado ou removido (null)', () => {
    const i = inscricaoAdulto();
    expect(i.editar({ email: Email.criar('novo@x.com') }, ctx).email?.valor).toBe('novo@x.com');
    expect(i.editar({ email: null }, ctx).email).toBeUndefined();
  });

  it('nova data de nascimento de menor exige responsável', () => {
    const novo = DataNascimento.criar('2012-01-15');
    expect(() => inscricaoAdulto().editar({ nascimento: novo }, ctx)).toThrow(
      ResponsavelObrigatorio,
    );
  });

  it('nova data de nascimento de menor com responsável informado na mesma edição', () => {
    const i = inscricaoAdulto().editar(
      { nascimento: DataNascimento.criar('2012-01-15'), responsavel: responsavelFixture() },
      ctx,
    );
    expect(i.responsavel?.nome.valor).toBe('Ana Souza');
  });

  it('menor que vira maior perde o responsável', () => {
    const menor = Inscricao.criar(dadosMenor());
    const i = menor.editar({ nascimento: DataNascimento.criar('1999-01-15') }, ctx);
    expect(i.responsavel).toBeUndefined();
  });

  it('menor editado em outro campo mantém o responsável', () => {
    const i = Inscricao.criar(dadosMenor()).editar({ peso: Peso.criar(50) }, ctx);
    expect(i.responsavel?.nome.valor).toBe('Ana Souza');
  });

  it('o aceite original do termo é preservado', () => {
    const menor = Inscricao.criar(dadosMenor());
    const i = menor.editar({ nascimento: DataNascimento.criar('1999-01-15') }, ctx);
    expect(i.consentimento).toEqual(menor.consentimento);
  });

  it('não altera a instância original', () => {
    const original = inscricaoAdulto();
    original.editar({ faixa: Faixa.criar('preta') }, ctx);
    expect(original.faixa.valor).toBe('azul');
  });
});

describe('trocarFoto', () => {
  it('substitui a foto e registra quem/quando', () => {
    const i = inscricaoAdulto().trocarFoto(
      FotoRef.criar('camp-1/insc-1-v2.webp'),
      'admin-1',
      ctx.agora,
    );
    expect(i.foto.caminho).toBe('camp-1/insc-1-v2.webp');
    expect(i.alteradaPor).toBe('admin-1');
    expect(i.alteradaEm).toEqual(ctx.agora);
  });
});
