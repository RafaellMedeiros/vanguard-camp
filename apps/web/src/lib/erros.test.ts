import {
  InscricaoConflitante,
  InscricaoDuplicada,
  InscricoesEncerradas,
  LimiteDeConsultasExcedido,
  SemCampeonatoAtivo,
  TermoSemNovaVersao,
} from '@vanguard-camp/application';
import {
  PesoInvalido,
  ResponsavelObrigatorio,
  TelefoneInvalido,
} from '@vanguard-camp/domain';
import { describe, expect, it } from 'vitest';
import { mapearErroParaMensagem } from './erros';

describe('mapearErroParaMensagem', () => {
  it('mapeia erros conhecidos de aplicação preservando contato da organização', () => {
    const encerradas = mapearErroParaMensagem(new InscricoesEncerradas('WhatsApp (11) 98888-7777'));
    expect(encerradas.codigo).toBe('InscricoesEncerradas');
    expect(encerradas.contatoOrganizacao).toBe('WhatsApp (11) 98888-7777');
    expect(encerradas.mensagem).toContain('encerradas');

    const duplicada = mapearErroParaMensagem(new InscricaoDuplicada('WhatsApp (11) 98888-7777'));
    expect(duplicada.codigo).toBe('InscricaoDuplicada');
    expect(duplicada.contatoOrganizacao).toBe('WhatsApp (11) 98888-7777');
    expect(duplicada.mensagem).toContain('Já existe');
  });

  it('mapeia erros de domínio em português claro', () => {
    expect(mapearErroParaMensagem(new TelefoneInvalido('123')).mensagem).toContain('DDD');
    expect(mapearErroParaMensagem(new PesoInvalido(-5)).mensagem).toContain('peso');
    expect(mapearErroParaMensagem(new ResponsavelObrigatorio()).mensagem).toContain('responsável');
    expect(mapearErroParaMensagem(new SemCampeonatoAtivo()).codigo).toBe('SemCampeonatoAtivo');
    expect(mapearErroParaMensagem(new LimiteDeConsultasExcedido()).codigo).toBe(
      'LimiteDeConsultasExcedido',
    );
    expect(mapearErroParaMensagem(new InscricaoConflitante('id-1')).codigo).toBe(
      'InscricaoConflitante',
    );
    expect(mapearErroParaMensagem(new TermoSemNovaVersao()).codigo).toBe('TermoSemNovaVersao');
  });

  it('esconde detalhes internos para erros inesperados', () => {
    const resultado = mapearErroParaMensagem(new Error('SQL syntax error at line 42'));
    expect(resultado.codigo).toBe('ErroInesperado');
    expect(resultado.mensagem).not.toContain('SQL');
    expect(resultado.mensagem).toContain('Tente novamente');
  });
});
