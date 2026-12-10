import type {
  AlteracoesPedido,
  ImagemEnviada,
  PedidoConsulta,
  PedidoCriarCampeonato,
  PedidoEditarInscricao,
  PedidoInscricao,
} from '@vanguard-camp/application';

function texto(formData: FormData, campo: string): string {
  const valor = formData.get(campo);
  return typeof valor === 'string' ? valor.trim() : '';
}

/** Converte `DD/MM/AAAA` para `AAAA-MM-DD`, preservando entradas já em ISO. */
export function parseDataParaIso(entrada: string): string {
  const limpo = entrada.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(limpo)) return limpo;
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(limpo);
  if (match) {
    const [, dia, mes, ano] = match;
    return `${ano}-${mes}-${dia}`;
  }
  return limpo;
}

/** Converte peso em formato brasileiro (`76,5`) ou padrão (`76.5`) para número. */
export function parsePesoBr(entrada: string): number {
  const limpo = entrada.trim().replace(',', '.');
  if (!limpo) return Number.NaN;
  return Number(limpo);
}

async function arquivoParaImagem(arquivo: FormDataEntryValue | null): Promise<ImagemEnviada> {
  if (!(arquivo instanceof File) || arquivo.size === 0) {
    return { bytes: new Uint8Array(0), tipo: '' };
  }
  const buffer = await arquivo.arrayBuffer();
  return {
    bytes: new Uint8Array(buffer),
    tipo: arquivo.type,
  };
}

export async function parsePedidoInscricao(formData: FormData): Promise<PedidoInscricao> {
  const academiaModo = texto(formData, 'academiaModo');
  const academia =
    academiaModo === 'vanguard'
      ? 'Vanguard'
      : academiaModo === 'outra'
        ? texto(formData, 'academiaOutra')
        : texto(formData, 'academia');

  const email = texto(formData, 'email');

  const respNome = texto(formData, 'responsavelNome');
  const respTelefone = texto(formData, 'responsavelTelefone');
  const respParentesco = texto(formData, 'responsavelParentesco');
  const respDescricao = texto(formData, 'responsavelDescricaoParentesco');

  const temResponsavel = Boolean(respNome || respTelefone || respParentesco);
  const responsavel = temResponsavel
    ? {
        nome: respNome,
        telefone: respTelefone,
        parentesco: respParentesco,
        ...(respDescricao ? { descricaoParentesco: respDescricao } : {}),
      }
    : undefined;

  const aceiteRaw = texto(formData, 'aceiteTermo');
  const aceiteTermo = aceiteRaw === 'on' || aceiteRaw === 'true' || aceiteRaw === '1';

  const foto = await arquivoParaImagem(formData.get('foto'));

  return {
    nome: texto(formData, 'nome'),
    telefone: texto(formData, 'telefone'),
    nascimento: parseDataParaIso(texto(formData, 'nascimento')),
    sexo: texto(formData, 'sexo'),
    faixa: texto(formData, 'faixa'),
    peso: parsePesoBr(texto(formData, 'peso')),
    academia,
    ...(email ? { email } : {}),
    ...(responsavel ? { responsavel } : {}),
    aceiteTermo,
    foto,
  };
}

export function parsePedidoConsulta(formData: FormData, ip: string): PedidoConsulta {
  return {
    telefone: texto(formData, 'telefone'),
    nascimento: parseDataParaIso(texto(formData, 'nascimento')),
    ip,
  };
}

export async function parsePedidoEditarInscricao(
  formData: FormData,
  id: string,
  admin: string,
): Promise<PedidoEditarInscricao> {
  const alteracoes: AlteracoesPedido = {};

  if (formData.has('nome')) alteracoes.nome = texto(formData, 'nome');
  if (formData.has('telefone')) alteracoes.telefone = texto(formData, 'telefone');
  if (formData.has('nascimento')) {
    alteracoes.nascimento = parseDataParaIso(texto(formData, 'nascimento'));
  }
  if (formData.has('sexo')) alteracoes.sexo = texto(formData, 'sexo');
  if (formData.has('faixa')) alteracoes.faixa = texto(formData, 'faixa');
  if (formData.has('peso')) alteracoes.peso = parsePesoBr(texto(formData, 'peso'));
  if (formData.has('academia')) alteracoes.academia = texto(formData, 'academia');
  if (formData.has('email')) {
    const email = texto(formData, 'email');
    alteracoes.email = email ? email : null;
  }

  const respNome = texto(formData, 'responsavelNome');
  const respTelefone = texto(formData, 'responsavelTelefone');
  const respParentesco = texto(formData, 'responsavelParentesco');
  const respDescricao = texto(formData, 'responsavelDescricaoParentesco');

  if (respNome || respTelefone || respParentesco) {
    alteracoes.responsavel = {
      nome: respNome,
      telefone: respTelefone,
      parentesco: respParentesco,
      ...(respDescricao ? { descricaoParentesco: respDescricao } : {}),
    };
  }

  const fotoEntrada = formData.get('foto');
  const foto =
    fotoEntrada instanceof File && fotoEntrada.size > 0
      ? await arquivoParaImagem(fotoEntrada)
      : undefined;

  return {
    id,
    admin,
    alteracoes,
    ...(foto ? { foto } : {}),
  };
}

export function parsePedidoCampeonato(formData: FormData): PedidoCriarCampeonato {
  const prazoRaw = texto(formData, 'prazoInscricao');
  const prazoInscricao = new Date(prazoRaw);
  const termoVersao = texto(formData, 'termoVersao');
  const termoTexto = texto(formData, 'termoTexto');

  return {
    nome: texto(formData, 'nome'),
    dataEvento: parseDataParaIso(texto(formData, 'dataEvento')),
    prazoInscricao,
    contatoOrganizacao: texto(formData, 'contatoOrganizacao'),
    ...(termoVersao || termoTexto ? { termo: { versao: termoVersao, texto: termoTexto } } : {}),
  };
}
