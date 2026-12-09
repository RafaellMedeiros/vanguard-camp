import { testarContratoCampeonatoRepository } from '@vanguard-camp/application/testing';
import { InMemoryCampeonatoRepository } from './campeonato-repository';

testarContratoCampeonatoRepository('em memória', () => new InMemoryCampeonatoRepository());
