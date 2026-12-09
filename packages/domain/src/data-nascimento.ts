import { DataInvalida } from './erros';

const ehBissexto = (ano: number) => (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
const diasNoMes = (ano: number, mes: number) =>
  mes === 2 ? (ehBissexto(ano) ? 29 : 28) : [4, 6, 9, 11].includes(mes) ? 30 : 31;

/** Data de calendário (sem fuso horário), no formato ISO `AAAA-MM-DD`. */
export class DataCivil {
  private constructor(
    readonly ano: number,
    readonly mes: number,
    readonly dia: number,
  ) {}

  static criar(iso: string): DataCivil {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) throw new DataInvalida(`formato esperado AAAA-MM-DD (recebido: "${iso}")`);
    const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])] as const;
    if (mes < 1 || mes > 12 || dia < 1 || dia > diasNoMes(ano, mes)) {
      throw new DataInvalida(`data inexistente "${iso}"`);
    }
    return new DataCivil(ano, mes, dia);
  }

  get iso(): string {
    const p = (n: number, t: number) => String(n).padStart(t, '0');
    return `${p(this.ano, 4)}-${p(this.mes, 2)}-${p(this.dia, 2)}`;
  }

  /** Comparação cronológica: negativo, zero ou positivo. */
  comparar(outra: DataCivil): number {
    return this.iso < outra.iso ? -1 : this.iso > outra.iso ? 1 : 0;
  }
}

export class DataNascimento {
  private constructor(readonly data: DataCivil) {}

  /** `hoje` (opcional) permite rejeitar nascimentos no futuro. */
  static criar(iso: string, hoje?: DataCivil): DataNascimento {
    const data = DataCivil.criar(iso);
    if (hoje && data.comparar(hoje) > 0) throw new DataInvalida('nascimento no futuro');
    return new DataNascimento(data);
  }

  get iso(): string {
    return this.data.iso;
  }

  /** Quem nasceu em 29/02 faz aniversário em 01/03 nos anos não bissextos. */
  idadeEm(referencia: DataCivil): number {
    if (referencia.comparar(this.data) < 0)
      throw new DataInvalida('referência anterior ao nascimento');
    let { mes, dia } = this.data;
    if (mes === 2 && dia === 29 && !ehBissexto(referencia.ano)) [mes, dia] = [3, 1];
    const fezAniversario =
      referencia.mes > mes || (referencia.mes === mes && referencia.dia >= dia);
    return referencia.ano - this.data.ano - (fezAniversario ? 0 : 1);
  }
}
