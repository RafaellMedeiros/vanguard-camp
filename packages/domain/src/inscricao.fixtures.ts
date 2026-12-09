import { Campeonato } from './campeonato';
import { DataNascimento } from './data-nascimento';
import { FotoRef, Inscricao, type DadosCriarInscricao } from './inscricao';
import { Responsavel } from './responsavel';
import { Faixa, Sexo } from './listas-fechadas';
import { Peso } from './peso';
import { Telefone } from './telefone';
import { Academia, Email, NomeCompleto } from './texto';

/** Evento em 2027-03-20: quem nasceu depois de 2009-03-20 é menor. */
export const campeonatoFixture = () =>
  Campeonato.criar({
    id: 'camp-1',
    nome: 'Vanguard Camp 2027',
    dataEvento: '2027-03-20',
    prazoInscricao: new Date('2027-03-01T02:59:59Z'),
    contatoOrganizacao: 'organizacao@vanguard.com.br',
    termo: { versao: 'v1', texto: 'Termo provisório' },
    ativo: true,
  });

export const responsavelFixture = () =>
  Responsavel.criar({ nome: 'Ana Souza', telefone: '(11) 91234-5678', parentesco: 'mae' });

export const dadosAdulto = (): DadosCriarInscricao => ({
  id: 'insc-1',
  campeonato: campeonatoFixture(),
  nome: NomeCompleto.criar('João da Silva'),
  telefone: Telefone.criar('(11) 98765-4321'),
  nascimento: DataNascimento.criar('1995-08-10'),
  sexo: Sexo.criar('masculino'),
  faixa: Faixa.criar('azul'),
  peso: Peso.criar(76.5),
  academia: Academia.vanguard(),
  email: Email.criar('joao@exemplo.com'),
  foto: FotoRef.criar('camp-1/insc-1.webp'),
  aceiteEm: new Date('2026-12-09T15:00:00Z'),
  criadaEm: new Date('2026-12-09T15:00:00Z'),
});

export const dadosMenor = (): DadosCriarInscricao => ({
  ...dadosAdulto(),
  id: 'insc-2',
  nome: NomeCompleto.criar('Pedro Souza'),
  nascimento: DataNascimento.criar('2012-01-15'),
  faixa: Faixa.criar('amarela'),
  responsavel: responsavelFixture(),
});

export const inscricaoAdulto = () => Inscricao.criar(dadosAdulto());
