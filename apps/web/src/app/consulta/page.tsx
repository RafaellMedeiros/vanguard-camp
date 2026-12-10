import { obterContainer } from '@/lib/container';
import { FormularioConsulta } from './formulario-consulta';

export const dynamic = 'force-dynamic';

export default async function ConsultaPage() {
  const { campeonatos } = obterContainer();
  const campeonato = await campeonatos.obterAtivo();

  return (
    <FormularioConsulta {...(campeonato ? { nomeCampeonato: campeonato.nome } : {})} />
  );
}
