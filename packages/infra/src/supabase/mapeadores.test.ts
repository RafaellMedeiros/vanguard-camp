import { describe, expect, it } from 'vitest';
import { Campeonato, Inscricao, Responsavel } from '@vanguard-camp/domain';
import {
  campeonatoDeLinha,
  campeonatoParaLinha,
  inscricaoDeLinha,
  inscricaoParaLinha,
  type CampeonatoLinha,
  type InscricaoLinha,
} from './mapeadores';

const campeonato = Campeonato.criar({
  id: '11111111-1111-4111-8111-111111111111',
  nome: 'Vanguard Camp 2027',
  dataEvento: '2027-03-20',
  prazoInscricao: new Date('2027-03-01T02:59:59Z'),
  contatoOrganizacao: 'organizacao@vanguard.com.br',
  termo: { versao: 'v1', texto: 'Termo provisório' },
  ativo: true,
});

const linhaAdulto = (): InscricaoLinha => ({
  id: '22222222-2222-4222-8222-222222222222',
  campeonato_id: campeonato.id,
  nome: 'João da Silva',
  telefone: '11987654321',
  nascimento: '1995-08-10',
  sexo: 'masculino',
  faixa: 'azul',
  peso_kg: 76.5,
  academia: 'Vanguard',
  email: 'joao@exemplo.com',
  foto_caminho: 'camp/insc.webp',
  responsavel_nome: null,
  responsavel_telefone: null,
  responsavel_parentesco: null,
  responsavel_parentesco_descricao: null,
  consentimento_aceito_em: '2026-12-09T15:00:00+00:00',
  consentimento_versao: 'v1',
  consentimento_pelo_responsavel: false,
  status: 'pendente',
  motivo_recusa: null,
  criada_em: '2026-12-09T15:00:00+00:00',
  alterada_em: '2026-12-09T15:00:00+00:00',
  alterada_por: null,
});

const linhaMenorRecusada = (): InscricaoLinha => ({
  ...linhaAdulto(),
  nome: 'Pedro Souza',
  nascimento: '2012-01-15',
  email: null,
  responsavel_nome: 'Ana Souza',
  responsavel_telefone: '11912345678',
  responsavel_parentesco: 'outro',
  responsavel_parentesco_descricao: 'tia',
  consentimento_pelo_responsavel: true,
  status: 'recusada',
  motivo_recusa: 'Foto ilegível',
  alterada_em: '2026-12-10T12:00:00+00:00',
  alterada_por: 'admin@vanguard',
});

describe('mapeador de Campeonato', () => {
  it('converte para linha e de volta sem perder nada', () => {
    const linha = campeonatoParaLinha(campeonato);
    expect(linha).toEqual({
      id: campeonato.id,
      nome: 'Vanguard Camp 2027',
      data_evento: '2027-03-20',
      prazo_inscricao: '2027-03-01T02:59:59.000Z',
      contato_organizacao: 'organizacao@vanguard.com.br',
      termo_versao: 'v1',
      termo_texto: 'Termo provisório',
      ativo: true,
    });
    expect(campeonatoDeLinha(linha)).toEqual(campeonato);
  });

  it('aceita o formato de timestamp devolvido pelo PostgREST', () => {
    const linha: CampeonatoLinha = {
      ...campeonatoParaLinha(campeonato),
      prazo_inscricao: '2027-03-01T02:59:59+00:00',
    };
    expect(campeonatoDeLinha(linha).prazoInscricao).toEqual(campeonato.prazoInscricao);
  });
});

describe('mapeador de Inscricao', () => {
  it('lê uma inscrição de maior: sem responsável, com e-mail', () => {
    const i = inscricaoDeLinha(linhaAdulto());
    expect(i.nome.valor).toBe('João da Silva');
    expect(i.telefone.valor).toBe('11987654321');
    expect(i.nascimento.iso).toBe('1995-08-10');
    expect(i.peso.kg).toBe(76.5);
    expect(i.academia.ehVanguard()).toBe(true);
    expect(i.email?.valor).toBe('joao@exemplo.com');
    expect(i.responsavel).toBeUndefined();
    expect(i.motivoRecusa).toBeUndefined();
    expect(i.alteradaPor).toBeUndefined();
    expect(i.consentimento.aceitoEm).toEqual(new Date('2026-12-09T15:00:00Z'));
  });

  it('lê menor recusada: responsável "outro", motivo e autor', () => {
    const i = inscricaoDeLinha(linhaMenorRecusada());
    expect(i.email).toBeUndefined();
    expect(i.responsavel).toEqual(
      Responsavel.criar({
        nome: 'Ana Souza',
        telefone: '11912345678',
        parentesco: 'outro',
        descricaoParentesco: 'tia',
      }),
    );
    expect(i.consentimento.aceitoPeloResponsavel).toBe(true);
    expect(i.status.valor).toBe('recusada');
    expect(i.motivoRecusa).toBe('Foto ilegível');
    expect(i.alteradaPor).toBe('admin@vanguard');
  });

  it.each([
    ['adulto pendente', linhaAdulto],
    ['menor recusada', linhaMenorRecusada],
  ])('ida e volta é idempotente (%s)', (_nome, fabrica) => {
    const inscricao = inscricaoDeLinha(fabrica());
    const linha = inscricaoParaLinha(inscricao);
    expect(inscricaoDeLinha(linha)).toEqual(inscricao);
    expect(inscricao).toBeInstanceOf(Inscricao);
  });

  it('escreve null (não undefined) nos campos ausentes', () => {
    const linha = inscricaoParaLinha(inscricaoDeLinha(linhaAdulto()));
    expect(linha.responsavel_nome).toBeNull();
    expect(linha.responsavel_parentesco).toBeNull();
    expect(linha.responsavel_parentesco_descricao).toBeNull();
    expect(linha.motivo_recusa).toBeNull();
    expect(linha.alterada_por).toBeNull();
    expect(linha.criada_em).toBe('2026-12-09T15:00:00.000Z');
  });

  it('descrição do parentesco só é gravada para "outro"', () => {
    const mae = inscricaoParaLinha(
      inscricaoDeLinha({
        ...linhaMenorRecusada(),
        responsavel_parentesco: 'mae',
        responsavel_parentesco_descricao: null,
      }),
    );
    expect(mae.responsavel_parentesco).toBe('mae');
    expect(mae.responsavel_parentesco_descricao).toBeNull();
  });
});
