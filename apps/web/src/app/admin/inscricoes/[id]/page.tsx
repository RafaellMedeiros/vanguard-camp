import { InscricaoNaoEncontrada } from '@vanguard-camp/application';
import { notFound } from 'next/navigation';
import { AdminHeader } from '@/components/admin-header';
import { exigirAdmin } from '@/lib/auth';
import { obterContainer } from '@/lib/container';
import {
  formatarDataBr,
  formatarDataHoraBr,
  formatarPesoBr,
  formatarTelefoneBr,
} from '@/lib/formatadores';
import { DetalheInscricaoClient } from './detalhe-inscricao-client';

export const dynamic = 'force-dynamic';

export default async function AdminDetalheInscricaoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await exigirAdmin();
  const { id } = await params;
  const { obterDetalheInscricao, campeonatos } = obterContainer();

  let detalhe;
  try {
    detalhe = await obterDetalheInscricao.executar(id);
  } catch (erro) {
    if (
      erro instanceof InscricaoNaoEncontrada ||
      (erro instanceof Error && erro.name === 'InscricaoNaoEncontrada')
    ) {
      notFound();
    }
    throw erro;
  }

  const { inscricao, fotoUrl } = detalhe;
  const campeonato = await campeonatos.porId(inscricao.campeonatoId);
  const ehMenor = campeonato ? campeonato.ehMenorNaDataDoEvento(inscricao.nascimento) : false;

  const responsavel = inscricao.responsavel
    ? {
        nome: inscricao.responsavel.nome.valor,
        telefone: formatarTelefoneBr(inscricao.responsavel.telefone.valor),
        parentesco: inscricao.responsavel.parentesco.tipo,
        ...(inscricao.responsavel.parentesco.tipo === 'outro'
          ? { descricaoParentesco: inscricao.responsavel.parentesco.descricao }
          : {}),
      }
    : undefined;

  return (
    <div className="min-h-screen bg-light-background">
      <AdminHeader adminEmail={admin.email} abaAtiva="inscricoes" />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8">
        <DetalheInscricaoClient
          dados={{
            id: inscricao.id,
            nome: inscricao.nome.valor,
            telefone: formatarTelefoneBr(inscricao.telefone.valor),
            nascimentoBr: formatarDataBr(inscricao.nascimento.iso),
            sexo: inscricao.sexo.valor,
            faixa: inscricao.faixa.valor,
            pesoBr: formatarPesoBr(inscricao.peso.kg),
            academia: inscricao.academia.nome,
            email: inscricao.email?.valor ?? '',
            fotoUrl,
            status: inscricao.status.valor,
            ...(inscricao.motivoRecusa !== undefined
              ? { motivoRecusa: inscricao.motivoRecusa }
              : {}),
            ehMenor,
            ...(responsavel ? { responsavel } : {}),
            consentimentoVersao: inscricao.consentimento.versao,
            consentimentoEmBr: formatarDataHoraBr(inscricao.consentimento.aceitoEm),
            aceitoPeloResponsavel: inscricao.consentimento.aceitoPeloResponsavel,
            criadaEmBr: formatarDataHoraBr(inscricao.criadaEm),
            alteradaEmBr: formatarDataHoraBr(inscricao.alteradaEm),
            ...(inscricao.alteradaPor !== undefined ? { alteradaPor: inscricao.alteradaPor } : {}),
          }}
        />
      </main>
    </div>
  );
}
