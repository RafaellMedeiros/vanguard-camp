import { testarContratoCampeonatoRepository } from '@vanguard-camp/application/testing';
import { InMemoryCampeonatoRepository } from './index';

testarContratoCampeonatoRepository('em memória', () => new InMemoryCampeonatoRepository());
