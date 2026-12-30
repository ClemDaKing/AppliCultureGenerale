// Textes français des thèmes universels.
import type { ThemeTexts } from '../texts';
import { cities } from './cities';
import { countries } from './countries';
import { etats } from './etats';
import { fleuvesUs } from './fleuvesUs';
import { chanceliers, presidentsUs } from './leaders';
import { os } from './os';
import { tableau } from './tableau';
import { cinema } from './works';

export const texts: ThemeTexts = {
  categories: { geo: 'Géographie', histoire: 'Histoire', institutions: 'Institutions', sciences: 'Sciences', culture: 'Culture' },
  tableau, countries, etats, fleuvesUs, os, cinema, presidentsUs, chanceliers, cities,
};
