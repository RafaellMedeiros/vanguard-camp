import type { Inscricao, Parentesco } from '@vanguard-camp/domain';
import {
  ListarInscricoes,
  type DependenciasListarInscricoes,
  type PedidoListarInscricoes,
} from './listar-inscricoes';

const BOM = '\uFEFF';
const QUEBRA_DE_LINHA = '\r\n';

const CABECALHO = [
  'Nome',
  'Telefone',
  'Nascimento',
  'Sexo',
  'Faixa',
  'Peso (kg)',
  'Academia',
  'E-mail',
  'Responsável',
  'Telefone do responsável',
  'Parentesco',
  'Status',
  'Motivo da recusa',
  'Criada em',
  'Alterada em',
  'Alterada por',
];

function descreverParentesco(parentesco: Parentesco): string {
  if (parentesco.tipo === 'pai') return 'pai';
  if (parentesco.tipo === 'mae') return 'mãe';
  return parentesco.descricao;
}

/**
 * Escapa uma célula: aspas quando há vírgula, aspas ou quebra de linha; e um apóstrofo na frente
 * de texto que o Excel interpretaria como fórmula (nome e academia vêm do público).
 */
function celula(valor: string): string {
  const seguro = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  return /[",\r\n]/.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro;
}

function linha(i: Inscricao): string[] {
  return [
    i.nome.valor,
    i.telefone.valor,
    i.nascimento.iso,
    i.sexo.valor,
    i.faixa.valor,
    String(i.peso.kg),
    i.academia.nome,
    i.email?.valor ?? '',
    i.responsavel?.nome.valor ?? '',
    i.responsavel?.telefone.valor ?? '',
    i.responsavel ? descreverParentesco(i.responsavel.parentesco) : '',
    i.status.valor,
    i.motivoRecusa ?? '',
    i.criadaEm.toISOString(),
    i.alteradaEm.toISOString(),
    i.alteradaPor ?? '',
  ];
}

/** CSV em UTF-8 com BOM (o Excel reconhece os acentos), linhas separadas por CRLF. */
export function inscricoesParaCsv(inscricoes: Inscricao[]): string {
  const linhas = [CABECALHO, ...inscricoes.map(linha)];
  return BOM + linhas.map((l) => l.map(celula).join(',')).join(QUEBRA_DE_LINHA);
}

export type DependenciasExportarInscricoesCsv = DependenciasListarInscricoes;

export class ExportarInscricoesCsv {
  private readonly listar: ListarInscricoes;

  constructor(dep: DependenciasExportarInscricoesCsv) {
    this.listar = new ListarInscricoes(dep);
  }

  async executar(pedido: PedidoListarInscricoes = {}): Promise<string> {
    return inscricoesParaCsv(await this.listar.executar(pedido));
  }
}
