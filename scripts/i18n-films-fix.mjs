// Choix faits à la main pour scripts/i18n-films.mjs, après relecture des écarts.

import { FILMS_DE } from './i18n-films-de.mjs';
import { FILMS_ES } from './i18n-films-es.mjs';
import { FILMS_IT } from './i18n-films-it.mjs';

/** Fiche Wikidata des films que leur titre français ne permet pas de retrouver. Vaut pour toutes les langues. */
export const FILM_IDS = {
  'quai-des-brumes': 'Q1544333',
  'le-sens-de-la-fete': 'Q30139493',
  'kaamelott-premier-volet': 'Q61874542',
  'pelle-le-conquerant': 'Q370707',
  'l-eternite-et-un-jour': 'Q697770',
  'jeanne-dielman-23-quai-du-commerce-1080-bruxelles': 'Q1686012',
};

/** Par langue : `titres` = [titre affiché, autres titres acceptés…] par identifiant ; `personnes` par nom français. */
export const FILM_FIX = {
  de: FILMS_DE,
  es: FILMS_ES,
  it: FILMS_IT,
  en: {
    titres: {
      // Formes courtes ou en toutes lettres, courantes en anglais.
      'le-seigneur-des-anneaux-la-communaute-de-l-anneau': ['The Lord of the Rings: The Fellowship of the Ring', 'The Fellowship of the Ring'],
      'le-seigneur-des-anneaux-les-deux-tours': ['The Lord of the Rings: The Two Towers', 'The Two Towers'],
      'le-seigneur-des-anneaux-le-retour-du-roi': ['The Lord of the Rings: The Return of the King', 'The Return of the King'],
      'les-trois-mousquetaires-d-artagnan': ["The Three Musketeers: D'Artagnan", 'The Three Musketeers'],
      'les-101-dalmatiens': ['One Hundred and One Dalmatians', '101 Dalmatians'],
      'la-reine-des-neiges-2': ['Frozen 2', 'Frozen II'],
      'huit-et-demi': ['8½', '8 1/2', 'Eight and a Half'],
      'douze-hommes-en-colere': ['12 Angry Men', 'Twelve Angry Men'],
      'twelve-years-a-slave': ['12 Years a Slave', 'Twelve Years a Slave'],
      'le-tour-du-monde-en-quatre-vingts-jours': ['Around the World in 80 Days', 'Around the World in Eighty Days'],
      'le-parrain-2e-partie': ['The Godfather Part II', 'The Godfather Part 2', 'The Godfather 2'],
      'docteur-folamour': ['Dr. Strangelove', 'Doctor Strangelove'],
      'le-jour-se-leve': ['Le jour se lève', 'Daybreak'],
      'danse-avec-les-loups': ['Dances with Wolves'],
      'plein-soleil': ['Purple Noon'],
      'beau-travail': ['Beau Travail', 'Good Work'],
      '8-femmes': ['8 Women', 'Eight Women'],
      'star-wars-le-reveil-de-la-force': ['Star Wars: The Force Awakens', 'The Force Awakens'],
      'l-empire-contre-attaque': ['The Empire Strikes Back', 'Star Wars: The Empire Strikes Back'],
      'la-guerre-des-etoiles': ['Star Wars', 'A New Hope', 'Star Wars: A New Hope'],
      'star-wars-la-menace-fantome': ['Star Wars: Episode I – The Phantom Menace', 'The Phantom Menace', 'Star Wars: The Phantom Menace'],
      'star-wars-la-revanche-des-sith': ['Star Wars: Episode III – Revenge of the Sith', 'Revenge of the Sith', 'Star Wars: Revenge of the Sith'],
      'harry-potter-a-l-ecole-des-sorciers': ["Harry Potter and the Philosopher's Stone", "Harry Potter and the Sorcerer's Stone"],
      'jeanne-dielman-23-quai-du-commerce-1080-bruxelles': ['Jeanne Dielman, 23 quai du Commerce, 1080 Bruxelles', 'Jeanne Dielman'],
      'la-grande-illusion': ['La Grande Illusion', 'Grand Illusion'],
      'les-tontons-flingueurs': ['Les Tontons flingueurs', 'Crooks in Clover'],
      'manon-des-sources': ['Manon of the Spring'],
      'le-diner-de-cons': ['The Dinner Game'],
      'bienvenue-chez-les-ch-tis': ['Welcome to the Sticks'],
      'le-boulanger-de-valorgue': ['The Baker of Valorgue'],
      'touchez-pas-au-grisbi': ['Touchez pas au grisbi'],
      'les-diaboliques': ['Les Diaboliques'],
      'la-vache-et-le-prisonnier': ['The Cow and I'],
      'zazie-dans-le-metro': ['Zazie dans le Métro'],
      'vivre-sa-vie': ['Vivre sa vie'],
      'le-gendarme-de-saint-tropez': ['The Troops of St. Tropez'],
      'le-boucher': ['Le Boucher'],
      'peau-d-ane': ['Donkey Skin'],
      'les-bronzes-font-du-ski': ['French Fried Vacation 2'],
      'tchao-pantin': ['So Long, Stooge'],
      'nikita': ['La Femme Nikita', 'Nikita'],
      'un-indien-dans-la-ville': ['Little Indian, Big City'],
      'asterix-et-obelix-contre-cesar': ['Asterix and Obelix vs. Caesar'],
      'la-verite-si-je-mens-2': ['Would I Lie to You? 2'],
      'les-bronzes-3-amis-pour-la-vie': ['French Fried Vacation 3'],
      'qu-est-ce-qu-on-a-fait-au-bon-dieu': ['Serial (Bad) Weddings'],
      'la-famille-belier': ['La Famille Bélier'],
      '120-battements-par-minute': ['BPM (Beats per Minute)', 'BPM'],
      'un-p-tit-truc-en-plus': ['A Little Something Extra'],
      'l-enfant': ["L'Enfant"],
      'le-miroir': ['Mirror'],
    },
    // Wikidata s'écarte de l'usage, ou la personne n'a pas de fiche à ce nom.
    personnes: {
      'Daniel Kwan': 'Daniel Kwan',
      'Theo Angelopoulos': 'Theo Angelopoulos',
      'Renée Falconetti': 'Renée Falconetti',
      'Sian Heder': 'Sian Heder',
      'Tony Leung Chiu-wai': 'Tony Leung Chiu-wai',
      'Valeria Bruni Tedeschi': 'Valeria Bruni Tedeschi',
      'Gian Maria Volonté': 'Gian Maria Volonté',
      'Alexeï Batalov': 'Aleksey Batalov',
      'Oleg Yankovski': 'Oleg Yankovsky',
      'Alexandre Kaïdanovski': 'Alexander Kaidanovsky',
    },
  },
};
