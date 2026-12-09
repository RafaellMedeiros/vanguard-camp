import { testarContratoInscricaoRepository } from '@vanguard-camp/application/testing';
import { InMemoryInscricaoRepository } from './index';

testarContratoInscricaoRepository('em memória', () => new InMemoryInscricaoRepository());
