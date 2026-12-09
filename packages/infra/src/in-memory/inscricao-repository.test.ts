import { testarContratoInscricaoRepository } from '@vanguard-camp/application/testing';
import { InMemoryInscricaoRepository } from './inscricao-repository';

testarContratoInscricaoRepository('em memória', () => new InMemoryInscricaoRepository());
