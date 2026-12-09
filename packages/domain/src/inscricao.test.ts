import { describe, expect, it } from 'vitest';
import { Inscricao, FotoRef } from './inscricao';
import { DataNascimento } from './data-nascimento';
import { FotoInvalida, ResponsavelObrigatorio } from './erros';
import { dadosAdulto, dadosMenor, responsavelFixture } from './inscricao.fixtures';

describe('Inscricao.criar', () => {
  it('nasce pendente, ativa, sem motivo nem autor, com datas iguais', () => {
    const i = Inscricao.criar(dadosAdulto());
    expect(i.status.valor).toBe('pendente');
    expect(i.estaAtiva()).toBe(true);
    expect(i.motivoRecusa).toBeUndefined();
    expect(i.alteradaPor).toBeUndefined();
    expect(i.criadaEm).toEqual(new Date('2026-12-09T15:00:00Z'));
    expect(i.alteradaEm).toEqual(i.criadaEm);
    expect(i.campeonatoId).toBe('camp-1');
    expect(i.telefone.valor).toBe('11987654321');
  });

  it('maior de idade: aceite é do próprio atleta e não guarda responsável', () => {
    const i = Inscricao.criar(dadosAdulto());
    expect(i.consentimento.aceitoPeloResponsavel).toBe(false);
    expect(i.consentimento.versao).toBe('v1');
    expect(i.consentimento.aceitoEm).toEqual(new Date('2026-12-09T15:00:00Z'));
    expect(i.responsavel).toBeUndefined();
  });

  it('maior de idade ignora um responsável informado', () => {
    const i = Inscricao.criar({ ...dadosAdulto(), responsavel: responsavelFixture() });
    expect(i.responsavel).toBeUndefined();
  });

  it('menor com responsável: aceite registrado como feito pelo responsável', () => {
    const i = Inscricao.criar(dadosMenor());
    expect(i.responsavel?.nome.valor).toBe('Ana Souza');
    expect(i.consentimento.aceitoPeloResponsavel).toBe(true);
  });

  it('menor sem responsável: erro', () => {
    const semResponsavel = dadosMenor();
    delete semResponsavel.responsavel;
    expect(() => Inscricao.criar(semResponsavel)).toThrow(ResponsavelObrigatorio);
  });

  it('menoridade vale na data do evento: 17 anos e 364 dias no evento exige responsável', () => {
    const base = dadosMenor();
    delete base.responsavel;
    const quaseMaior = { ...base, nascimento: DataNascimento.criar('2009-03-21') };
    expect(() => Inscricao.criar(quaseMaior)).toThrow(ResponsavelObrigatorio);
    const maior = { ...base, nascimento: DataNascimento.criar('2009-03-20') };
    expect(Inscricao.criar(maior).responsavel).toBeUndefined();
  });
});

describe('FotoRef', () => {
  it('aceita caminho não vazio e rejeita vazio', () => {
    expect(FotoRef.criar(' a/b.webp ').caminho).toBe('a/b.webp');
    expect(() => FotoRef.criar('  ')).toThrow(FotoInvalida);
  });
});
