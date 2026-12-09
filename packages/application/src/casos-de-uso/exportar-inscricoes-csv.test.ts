import { Academia, Inscricao, NomeCompleto } from '@vanguard-camp/domain';
import { dadosAdulto, dadosMenor } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { SemCampeonatoAtivo } from '../erros';
import { InMemoryCampeonatoRepository, InMemoryInscricaoRepository } from '../testing';
import { ExportarInscricoesCsv, inscricoesParaCsv } from './exportar-inscricoes-csv';

const T0 = new Date('2026-12-09T15:00:00Z');
const BOM = '\uFEFF';

const linhas = (csv: string) => csv.replace(BOM, '').split('\r\n');

describe('inscricoesParaCsv', () => {
  it('começa com BOM UTF-8 (Excel reconhece os acentos) e traz o cabeçalho', () => {
    const csv = inscricoesParaCsv([]);
    expect(csv.startsWith(BOM)).toBe(true);
    expect(linhas(csv)[0]).toBe(
      'Nome,Telefone,Nascimento,Sexo,Faixa,Peso (kg),Academia,E-mail,Responsável,Telefone do responsável,Parentesco,Status,Motivo da recusa,Criada em,Alterada em,Alterada por',
    );
  });

  it('exporta uma linha por inscrição, com os dados do atleta', () => {
    const linha = linhas(inscricoesParaCsv([Inscricao.criar(dadosAdulto())]))[1];
    expect(linha).toBe(
      'João da Silva,11987654321,1995-08-10,masculino,azul,76.5,Vanguard,joao@exemplo.com,,,,pendente,,2026-12-09T15:00:00.000Z,2026-12-09T15:00:00.000Z,',
    );
  });

  it('inclui os dados do responsável quando é menor', () => {
    const linha = linhas(inscricoesParaCsv([Inscricao.criar(dadosMenor())]))[1] ?? '';
    const colunas = linha.split(',');
    expect(colunas[8]).not.toBe('');
    expect(colunas[9]).toMatch(/^\d{11}$/);
    expect(colunas[10]).not.toBe('');
  });

  it('coloca entre aspas e escapa vírgula, aspas e quebra de linha', () => {
    const recusada = Inscricao.criar(dadosAdulto()).recusar(
      'Foto ruim, sem rosto\nenvie uma "de frente"',
      'admin-1',
      T0,
    );
    const csv = inscricoesParaCsv([recusada]);
    expect(csv).toContain('"Foto ruim, sem rosto\nenvie uma ""de frente"""');
    // a quebra de linha dentro das aspas não vira uma nova linha do CSV
    expect(linhas(csv)).toHaveLength(2);
  });

  it.each(['=SOMA(A1:A2)', '+55 11', '-1', '@usuario'])(
    'neutraliza injeção de fórmula em texto vindo do público (%s)',
    (perigoso) => {
      const insc = Inscricao.criar({
        ...dadosAdulto(),
        nome: NomeCompleto.criar(`${perigoso} Silva`),
        academia: Academia.criar(`${perigoso} Team`),
      });
      const linha = linhas(inscricoesParaCsv([insc]))[1] ?? '';
      expect(linha).toContain(`'${perigoso} Silva`);
      expect(linha).toContain(`'${perigoso} Team`);
    },
  );
});

describe('ExportarInscricoesCsv', () => {
  let campeonatos: InMemoryCampeonatoRepository;
  let inscricoes: InMemoryInscricaoRepository;

  beforeEach(async () => {
    campeonatos = new InMemoryCampeonatoRepository();
    inscricoes = new InMemoryInscricaoRepository();
    await campeonatos.salvar(dadosAdulto().campeonato);
    await inscricoes.salvar(Inscricao.criar({ ...dadosAdulto(), id: 'a' }));
    await inscricoes.salvar(
      Inscricao.criar({ ...dadosMenor(), id: 'b', criadaEm: T0 }).aprovar('x', T0),
    );
  });

  it('exporta as inscrições do campeonato ativo', async () => {
    const csv = await new ExportarInscricoesCsv({ campeonatos, inscricoes }).executar();
    expect(linhas(csv)).toHaveLength(3);
  });

  it('respeita o filtro de status', async () => {
    const csv = await new ExportarInscricoesCsv({ campeonatos, inscricoes }).executar({
      status: 'aprovada',
    });
    expect(linhas(csv)).toHaveLength(2);
    expect(csv).toContain(',aprovada,');
  });

  it('sem campeonato ativo → SemCampeonatoAtivo', async () => {
    await expect(
      new ExportarInscricoesCsv({
        campeonatos: new InMemoryCampeonatoRepository(),
        inscricoes,
      }).executar(),
    ).rejects.toBeInstanceOf(SemCampeonatoAtivo);
  });
});
