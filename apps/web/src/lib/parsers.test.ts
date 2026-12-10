import { describe, expect, it } from 'vitest';
import {
  parseDataParaIso,
  parsePedidoCampeonato,
  parsePedidoConsulta,
  parsePedidoEditarInscricao,
  parsePedidoInscricao,
  parsePesoBr,
} from './parsers';

function criarArquivoFoto(nome = 'rosto.jpg', tipo = 'image/jpeg', tamanho = 10): File {
  return new File([new Uint8Array(tamanho)], nome, { type: tipo });
}

describe('parseDataParaIso', () => {
  it('mantém data já em AAAA-MM-DD', () => {
    expect(parseDataParaIso('2000-05-20')).toBe('2000-05-20');
  });

  it('converte DD/MM/AAAA para AAAA-MM-DD', () => {
    expect(parseDataParaIso('20/05/2000')).toBe('2000-05-20');
  });

  it('devolve entrada aparada quando não bate com o formato', () => {
    expect(parseDataParaIso('  invalida  ')).toBe('invalida');
  });
});

describe('parsePesoBr', () => {
  it('aceita vírgula ou ponto decimal', () => {
    expect(parsePesoBr('76,5')).toBe(76.5);
    expect(parsePesoBr('76.5')).toBe(76.5);
    expect(parsePesoBr('80')).toBe(80);
  });

  it('retorna NaN para entrada vazia ou não numérica', () => {
    expect(Number.isNaN(parsePesoBr(''))).toBe(true);
    expect(Number.isNaN(parsePesoBr('abc'))).toBe(true);
  });
});

describe('parsePedidoInscricao', () => {
  it('converte FormData completo de atleta maior da Vanguard', async () => {
    const fd = new FormData();
    fd.set('nome', 'Lucas Almeida Costa');
    fd.set('telefone', '(11) 99999-8888');
    fd.set('nascimento', '15/03/1998');
    fd.set('sexo', 'masculino');
    fd.set('faixa', 'azul');
    fd.set('peso', '76,5');
    fd.set('academiaModo', 'vanguard');
    fd.set('email', 'lucas@exemplo.com');
    fd.set('aceiteTermo', 'on');
    fd.set('foto', criarArquivoFoto('lucas.png', 'image/png', 16));

    const pedido = await parsePedidoInscricao(fd);

    expect(pedido.nome).toBe('Lucas Almeida Costa');
    expect(pedido.telefone).toBe('(11) 99999-8888');
    expect(pedido.nascimento).toBe('1998-03-15');
    expect(pedido.sexo).toBe('masculino');
    expect(pedido.faixa).toBe('azul');
    expect(pedido.peso).toBe(76.5);
    expect(pedido.academia).toBe('Vanguard');
    expect(pedido.email).toBe('lucas@exemplo.com');
    expect(pedido.responsavel).toBeUndefined();
    expect(pedido.aceiteTermo).toBe(true);
    expect(pedido.foto.tipo).toBe('image/png');
    expect(pedido.foto.bytes.byteLength).toBe(16);
  });

  it('usa academiaOutra quando academiaModo é "outra" e inclui responsável quando preenchido', async () => {
    const fd = new FormData();
    fd.set('nome', 'Gabriel Souza');
    fd.set('telefone', '11991234567');
    fd.set('nascimento', '2012-06-14');
    fd.set('sexo', 'masculino');
    fd.set('faixa', 'verde');
    fd.set('peso', '58,4');
    fd.set('academiaModo', 'outra');
    fd.set('academiaOutra', 'Alliance');
    fd.set('responsavelNome', 'Marcos Martins');
    fd.set('responsavelTelefone', '(11) 98888-1234');
    fd.set('responsavelParentesco', 'outro');
    fd.set('responsavelDescricaoParentesco', 'Tio');
    fd.set('aceiteTermo', 'true');
    fd.set('foto', criarArquivoFoto());

    const pedido = await parsePedidoInscricao(fd);

    expect(pedido.academia).toBe('Alliance');
    expect(pedido.responsavel).toEqual({
      nome: 'Marcos Martins',
      telefone: '(11) 98888-1234',
      parentesco: 'outro',
      descricaoParentesco: 'Tio',
    });
  });

  it('omite email quando em branco e envia foto vazia quando nenhum arquivo foi anexado', async () => {
    const fd = new FormData();
    fd.set('nome', 'Ana Silva');
    fd.set('telefone', '11999990000');
    fd.set('nascimento', '1995-01-10');
    fd.set('sexo', 'feminino');
    fd.set('faixa', 'branca');
    fd.set('peso', '60');
    fd.set('academiaModo', 'vanguard');
    fd.set('email', '   ');

    const pedido = await parsePedidoInscricao(fd);

    expect(pedido.email).toBeUndefined();
    expect(pedido.aceiteTermo).toBe(false);
    expect(pedido.foto.bytes.byteLength).toBe(0);
  });
});

describe('parsePedidoConsulta', () => {
  it('converte telefone, nascimento e IP', () => {
    const fd = new FormData();
    fd.set('telefone', '(11) 99999-8888');
    fd.set('nascimento', '15/03/1998');

    expect(parsePedidoConsulta(fd, '203.0.113.10')).toEqual({
      telefone: '(11) 99999-8888',
      nascimento: '1998-03-15',
      ip: '203.0.113.10',
    });
  });
});

describe('parsePedidoEditarInscricao', () => {
  it('extrai alterações e ignora foto vazia (sem troca)', async () => {
    const fd = new FormData();
    fd.set('nome', 'Gabriel Editado');
    fd.set('telefone', '11991234567');
    fd.set('nascimento', '2012-06-14');
    fd.set('sexo', 'masculino');
    fd.set('faixa', 'azul');
    fd.set('peso', '60,2');
    fd.set('academia', 'Vanguard');
    fd.set('email', '');
    fd.set('foto', new File([], '', { type: '' }));

    const pedido = await parsePedidoEditarInscricao(fd, 'insc-1', 'admin@vanguard.com.br');

    expect(pedido.id).toBe('insc-1');
    expect(pedido.admin).toBe('admin@vanguard.com.br');
    expect(pedido.foto).toBeUndefined();
    expect(pedido.alteracoes).toEqual({
      nome: 'Gabriel Editado',
      telefone: '11991234567',
      nascimento: '2012-06-14',
      sexo: 'masculino',
      faixa: 'azul',
      peso: 60.2,
      academia: 'Vanguard',
      email: null,
    });
  });

  it('inclui nova foto quando arquivo não vazio é enviado', async () => {
    const fd = new FormData();
    fd.set('nome', 'Gabriel');
    fd.set('foto', criarArquivoFoto('nova.webp', 'image/webp', 24));

    const pedido = await parsePedidoEditarInscricao(fd, 'insc-1', 'admin@vanguard.com.br');

    expect(pedido.foto?.tipo).toBe('image/webp');
    expect(pedido.foto?.bytes.byteLength).toBe(24);
  });
});

describe('parsePedidoCampeonato', () => {
  it('converte dados de campeonato com termo customizado', () => {
    const fd = new FormData();
    fd.set('nome', '1º Campeonato Vanguard');
    fd.set('dataEvento', '15/03/2027');
    fd.set('prazoInscricao', '2027-03-10T23:59');
    fd.set('contatoOrganizacao', 'WhatsApp (11) 98888-7777');
    fd.set('termoVersao', '1.0');
    fd.set('termoTexto', 'Texto do termo LGPD.');

    const pedido = parsePedidoCampeonato(fd);

    expect(pedido.nome).toBe('1º Campeonato Vanguard');
    expect(pedido.dataEvento).toBe('2027-03-15');
    expect(pedido.prazoInscricao).toBeInstanceOf(Date);
    expect(Number.isNaN(pedido.prazoInscricao.getTime())).toBe(false);
    expect(pedido.contatoOrganizacao).toBe('WhatsApp (11) 98888-7777');
    expect(pedido.termo).toEqual({ versao: '1.0', texto: 'Texto do termo LGPD.' });
  });
});
