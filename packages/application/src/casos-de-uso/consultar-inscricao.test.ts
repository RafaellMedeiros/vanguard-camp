import { Campeonato, FotoRef, Inscricao } from '@vanguard-camp/domain';
import { dadosAdulto, dadosMenor } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { LimiteDeConsultasExcedido, SemCampeonatoAtivo } from '../erros';
import {
  FixedClock,
  InMemoryCampeonatoRepository,
  InMemoryFotoStorage,
  InMemoryInscricaoRepository,
  InMemoryRateLimiter,
} from '../testing';
import { ConsultarInscricao } from './consultar-inscricao';

const CONSULTA = { telefone: '(11) 98765-4321', nascimento: '1995-08-10', ip: '1.1.1.1' };

describe('ConsultarInscricao', () => {
  let campeonatos: InMemoryCampeonatoRepository;
  let inscricoes: InMemoryInscricaoRepository;
  let fotos: InMemoryFotoStorage;
  let clock: FixedClock;
  let casoDeUso: ConsultarInscricao;
  let campeonato: Campeonato;

  const salvarComFoto = async (inscricao: Inscricao) => {
    await fotos.salvar(inscricao.campeonatoId, inscricao.id, {
      bytes: new Uint8Array([1]),
      tipo: 'image/webp',
    });
    await inscricoes.salvar(inscricao);
  };

  beforeEach(async () => {
    campeonatos = new InMemoryCampeonatoRepository();
    inscricoes = new InMemoryInscricaoRepository();
    fotos = new InMemoryFotoStorage();
    clock = new FixedClock(new Date('2026-12-10T12:00:00Z'));
    casoDeUso = new ConsultarInscricao({
      campeonatos,
      inscricoes,
      fotos,
      limiter: new InMemoryRateLimiter({ limite: 10, janelaMs: 60_000 }, clock),
    });
    campeonato = dadosAdulto().campeonato;
    await campeonatos.salvar(campeonato);
  });

  it('devolve só nome, URL assinada da foto, faixa, status e motivo (nunca dados pessoais)', async () => {
    await salvarComFoto(Inscricao.criar(dadosAdulto()));
    const resultado = await casoDeUso.executar(CONSULTA);

    expect(resultado).toEqual({
      encontrada: true,
      nome: 'João da Silva',
      fotoUrl: 'https://fotos.fake/camp-1/insc-1.webp?assinada=1',
      faixa: 'azul',
      status: 'pendente',
    });
    const json = JSON.stringify(resultado);
    for (const proibido of ['11987654321', '1995-08-10', '76.5', 'joao@exemplo.com', '98765']) {
      expect(json).not.toContain(proibido);
    }
  });

  it('inscrição de menor não expõe o responsável', async () => {
    await salvarComFoto(
      Inscricao.criar({ ...dadosMenor(), foto: FotoRef.criar('camp-1/insc-2.webp') }),
    );
    const resultado = await casoDeUso.executar({
      ...CONSULTA,
      nascimento: '2012-01-15',
    });
    expect(Object.keys(resultado).sort()).toEqual([
      'encontrada',
      'faixa',
      'fotoUrl',
      'nome',
      'status',
    ]);
    expect(JSON.stringify(resultado)).not.toMatch(/Ana Souza|91234|responsavel/i);
  });

  it('recusada inclui o motivo', async () => {
    const recusada = Inscricao.criar(dadosAdulto()).recusar(
      'Foto sem rosto',
      'admin',
      clock.agora(),
    );
    await salvarComFoto(recusada);
    expect(await casoDeUso.executar(CONSULTA)).toMatchObject({
      encontrada: true,
      status: 'recusada',
      motivoRecusa: 'Foto sem rosto',
    });
  });

  it('com várias inscrições, mostra a mais recente', async () => {
    const antiga = Inscricao.criar({ ...dadosAdulto(), id: 'insc-1' }).recusar(
      'Dados errados',
      'admin',
      clock.agora(),
    );
    const nova = Inscricao.criar({
      ...dadosAdulto(),
      id: 'insc-9',
      criadaEm: new Date('2026-12-09T18:00:00Z'),
    });
    await salvarComFoto(antiga);
    await salvarComFoto(nova);
    expect(await casoDeUso.executar(CONSULTA)).toMatchObject({ status: 'pendente' });
  });

  it('aceita telefone sem máscara', async () => {
    await salvarComFoto(Inscricao.criar(dadosAdulto()));
    expect(await casoDeUso.executar({ ...CONSULTA, telefone: '11987654321' })).toMatchObject({
      encontrada: true,
    });
  });

  it('não encontrada: resposta genérica única com o contato da organização', async () => {
    await salvarComFoto(Inscricao.criar(dadosAdulto()));
    const telefoneErrado = await casoDeUso.executar({ ...CONSULTA, telefone: '(11) 90000-0000' });
    const nascimentoErrado = await casoDeUso.executar({ ...CONSULTA, nascimento: '1990-01-01' });
    expect(telefoneErrado).toEqual({
      encontrada: false,
      contatoOrganizacao: campeonato.contatoOrganizacao,
    });
    expect(nascimentoErrado).toEqual(telefoneErrado);
  });

  it('telefone ou data malformados também dão a resposta genérica', async () => {
    const esperado = { encontrada: false, contatoOrganizacao: campeonato.contatoOrganizacao };
    expect(await casoDeUso.executar({ ...CONSULTA, telefone: '123' })).toEqual(esperado);
    expect(await casoDeUso.executar({ ...CONSULTA, nascimento: 'abc' })).toEqual(esperado);
  });

  it('não encontra inscrição de outro campeonato', async () => {
    await salvarComFoto(Inscricao.criar({ ...dadosAdulto(), id: 'x' }));
    await campeonatos.salvar(campeonato.comAtivo(false));
    const novo = Campeonato.criar({
      id: 'camp-2',
      nome: 'Novo',
      dataEvento: '2027-09-01',
      prazoInscricao: new Date('2027-08-01T00:00:00Z'),
      contatoOrganizacao: 'novo@vanguard.com.br',
      termo: { versao: 'v1', texto: 't' },
      ativo: true,
    });
    await campeonatos.salvar(novo);
    expect(await casoDeUso.executar(CONSULTA)).toEqual({
      encontrada: false,
      contatoOrganizacao: 'novo@vanguard.com.br',
    });
  });

  it('sem campeonato ativo → SemCampeonatoAtivo', async () => {
    await campeonatos.salvar(campeonato.comAtivo(false));
    await expect(casoDeUso.executar(CONSULTA)).rejects.toBeInstanceOf(SemCampeonatoAtivo);
  });

  describe('limite de tentativas', () => {
    it('a 11ª consulta no mesmo minuto/IP é negada; outro IP não é afetado', async () => {
      for (let i = 0; i < 10; i++) await casoDeUso.executar(CONSULTA);
      await expect(casoDeUso.executar(CONSULTA)).rejects.toBeInstanceOf(LimiteDeConsultasExcedido);
      await expect(casoDeUso.executar({ ...CONSULTA, ip: '2.2.2.2' })).resolves.toBeDefined();
    });

    it('libera de novo depois da janela', async () => {
      for (let i = 0; i < 10; i++) await casoDeUso.executar(CONSULTA);
      clock.avancar(60_001);
      await expect(casoDeUso.executar(CONSULTA)).resolves.toBeDefined();
    });

    it('tentativas com dados malformados também contam', async () => {
      for (let i = 0; i < 10; i++) await casoDeUso.executar({ ...CONSULTA, telefone: '1' });
      await expect(casoDeUso.executar(CONSULTA)).rejects.toBeInstanceOf(LimiteDeConsultasExcedido);
    });
  });
});
