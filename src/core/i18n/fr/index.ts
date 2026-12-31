// Le français, langue d'origine : textes des thèmes universels, du moteur et de l'interface.
import type { ThemeTexts, UiTexts } from '../texts';
import { cities } from './cities';
import { countries } from './countries';
import { deletion } from './deletion';
import { etats } from './etats';
import { fleuvesUs } from './fleuvesUs';
import { game } from './game';
import { home } from './home';
import { chanceliers, presidentsUs } from './leaders';
import { online } from './online';
import { os } from './os';
import { privacy } from './privacy';
import { tableau } from './tableau';
import { cinema } from './works';

export { engine } from './engine';

export const texts: ThemeTexts = {
  categories: { geo: 'Géographie', histoire: 'Histoire', institutions: 'Institutions', sciences: 'Sciences', culture: 'Culture' },
  tableau, countries, etats, fleuvesUs, os, cinema, presidentsUs, chanceliers, cities,
};

export const ui: UiTexts = { ...home, ...game, online, privacy, deletion };
