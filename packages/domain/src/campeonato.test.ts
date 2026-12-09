import { describe, expect, it } from 'vitest';
import { Campeonato, type DadosCampeonato } from './campeonato';
import { DataNascimento } from './data-nascimento';
import { CampeonatoInvalido } from './erros';

const dados: DadosCampeonato = {
  id: 'c1',
  nome: 'Vanguard Camp 2027',
  dataEvento: '2027-03-20',
  prazoInscricao: new Date('2027-03-01T02:59:59Z'),
  contatoOrganizacao: 'organizacao@vanguard.com.br',
  termo: { versao: 'v1', texto: 'Autorizo o uso dos meus dados…' },
  ativo: true,
};

describe('Campeonato.criar', () => {
  it('cria com dados válidos', () => {
    const c = Campeonato.criar(dados);
    expect(c.id).toBe('c1');
    expect(c.nome).toBe('Vanguard Camp 2027');
    expect(c.dataEvento.iso).toBe('2027-03-20');
    expect(c.termo.versao).toBe('v1');
    expect(c.ativo).toBe(true);
  });
  it.each([
    ['nome vazio', { nome: ' ' }],
    ['contato vazio', { contatoOrganizacao: '' }],
    ['versão do termo vazia', { termo: { versao: '', texto: 'x' } }],
    ['texto do termo vazio', { termo: { versao: 'v1', texto: ' ' } }],
    ['prazo inválido', { prazoInscricao: new Date('x') }],
    ['data do evento inválida', { dataEvento: '2027-02-30' }],
  ] as const)('rejeita %s', (_nome, mudanca) => {
    expect(() => Campeonato.criar({ ...dados, ...mudanca })).toThrow();
  });
  it('rejeita nome vazio com erro tipado', () => {
    expect(() => Campeonato.criar({ ...dados, nome: ' ' })).toThrow(CampeonatoInvalido);
  });
});

describe('inscricoesAbertas', () => {
  const c = Campeonato.criar(dados);
  it('abertas antes do prazo', () => {
    expect(c.inscricoesAbertas(new Date('2027-02-01T00:00:00Z'))).toBe(true);
  });
  it('abertas exatamente no prazo', () => {
    expect(c.inscricoesAbertas(new Date('2027-03-01T02:59:59Z'))).toBe(true);
  });
  it('fechadas depois do prazo', () => {
    expect(c.inscricoesAbertas(new Date('2027-03-01T03:00:00Z'))).toBe(false);
  });
});

describe('ehMenorNaDataDoEvento', () => {
  const c = Campeonato.criar(dados); // evento em 2027-03-20
  it('17 anos e 364 dias no evento: menor', () => {
    expect(c.ehMenorNaDataDoEvento(DataNascimento.criar('2009-03-21'))).toBe(true);
  });
  it('18 anos completos no dia do evento: maior', () => {
    expect(c.ehMenorNaDataDoEvento(DataNascimento.criar('2009-03-20'))).toBe(false);
  });
  it('conta a idade na data do evento, não na de hoje', () => {
    expect(c.ehMenorNaDataDoEvento(DataNascimento.criar('2009-06-01'))).toBe(true);
  });
  it('adulto', () => {
    expect(c.ehMenorNaDataDoEvento(DataNascimento.criar('1990-01-01'))).toBe(false);
  });
  it('nascido depois do evento não é tratado como erro: é menor', () => {
    expect(c.ehMenorNaDataDoEvento(DataNascimento.criar('2027-04-01'))).toBe(true);
  });
});

describe('comAtivo', () => {
  const c = Campeonato.criar(dados);
  it('devolve cópia com o novo estado, sem alterar o original', () => {
    const inativo = c.comAtivo(false);
    expect(inativo.ativo).toBe(false);
    expect(inativo.id).toBe(c.id);
    expect(inativo.nome).toBe(c.nome);
    expect(c.ativo).toBe(dados.ativo);
  });
  it('preserva os demais campos', () => {
    const outro = c.comAtivo(!c.ativo);
    expect(outro.prazoInscricao).toEqual(c.prazoInscricao);
    expect(outro.dataEvento.iso).toBe(c.dataEvento.iso);
    expect(outro.termo).toEqual(c.termo);
  });
});
