// Contrats des textes traduits. Chaque langue fournit des phrases complètes, jamais des mots à assembler :
// les accords et les déclinaisons diffèrent trop d'une langue à l'autre.
import type { Category } from '../types';
import type { countries } from './fr/countries';
import type { DeletionTexts } from './fr/deletion';
import type { engine } from './fr/engine';
import type { etats } from './fr/etats';
import type { fleuvesUs } from './fr/fleuvesUs';
import type { game } from './fr/game';
import type { home } from './fr/home';
import type { online } from './fr/online';
import type { os } from './fr/os';
import type { PrivacyTexts } from './fr/privacy';
import type { tableau } from './fr/tableau';

export type Pair = readonly [string, string];
export interface ModeText {
  readonly title: string;
  readonly desc: string;
}
export interface ExampleText {
  readonly title: string;
  readonly example: Pair;
}
export interface ZoomText {
  readonly label: string;
  readonly aria: string;
}

/** Thème « dirigeants successifs ». */
export interface LeaderTexts {
  readonly title: string;
  readonly tab: string;
  intro(n: number): string;
  /** Aide de la frise ; `to` vaut `null` si le dernier mandat est en cours. */
  help(from: number, to: number | null): string;
  readonly namePlaceholder: string;
  readonly yearPlaceholder: string;
  readonly questions: { readonly place: string; readonly mute: string; readonly annee: string; readonly debut: string; readonly succ: string };
  readonly modes: {
    readonly frise: ModeText; readonly muette: ModeText; readonly annee: ExampleText;
    readonly debut: ExampleText; readonly succ: ExampleText; readonly melange: ModeText;
  };
  /** « Président n° 3 » */
  tag(rang: number): string;
  mandats(n: number): string;
  /** « 1959 – 1969 », « depuis 2017 » (dates ISO). */
  period(debut: string, fin: string | null): string;
  readonly review: {
    readonly title: string; readonly placeholder: string; cardDesc(n: number): string; readonly hint: string;
    readonly columns: { readonly rang: string; readonly nom: string; readonly periode: string; readonly mandats: string; readonly dynastie: string };
  };
}

/** Carte muette des villes d'un pays. */
export interface CityTexts {
  readonly title: string;
  intro(n: number): string;
  readonly mapLabel: string;
  readonly credit: string;
  /** Bouton « vue entière » de la carte. */
  readonly whole: ZoomText;
  readonly shortcut?: ZoomText;
  readonly questions: { readonly map: string; readonly nom: string; readonly region: string };
  readonly help: { readonly map: string; readonly nom: string };
  readonly cityPlaceholder: string;
  readonly regionPlaceholder: string;
  readonly modes: { readonly carte: ModeText; readonly nom: ModeText; readonly region: string; readonly melange: ModeText };
  /** « Région », « Land » : colonne et ligne de la fiche. */
  readonly regionLabel: string;
  /** Libellé à garder avec sa majuscule dans la correction. */
  readonly keepCase: boolean;
  readonly statusLabel: string;
  readonly capital: string;
  readonly regionCapital: string;
  readonly review: { readonly title: string; readonly placeholder: string; cardDesc(n: number): string; readonly cityColumn: string; readonly hint: string };
}

/** Thème « œuvres » : films, chansons. */
export interface WorkTexts {
  readonly title: string;
  readonly tab: string;
  intro(n: number): string;
  readonly questions: { readonly auteur: string; readonly annee: string; readonly decennie: string; readonly oeuvre: string };
  /** Sujet de la question « œuvre » : l'auteur, avec la ponctuation de la langue. */
  ofAuthor(name: string): string;
  readonly placeholders: { readonly auteur: string; readonly annee: string; readonly decennie: string; readonly oeuvre: string };
  /** « Années 1980 », et les autres façons de l'écrire. */
  decade(year: number): string;
  decadeAlt(year: number): readonly string[];
  readonly labels: { readonly auteur: string; readonly annee: string; readonly acteurs: string; readonly pays: string; readonly prix: string };
  readonly animation: string;
  /** Nom affiché d'un pays ou d'une récompense (identifiés par leur nom français). */
  country(id: string): string;
  award(id: string): string;
  /** Question sur les acteurs ; absente : pas de jeu. */
  readonly acteur?: { readonly question: string; readonly placeholder: string; readonly mode: ModeText };
  /** Question sur le pays de l'interprète ; absente : pas de jeu. */
  readonly pays?: { readonly question: string; readonly placeholder: string; alt(id: string): readonly string[]; readonly mode: ModeText };
  readonly modes: { readonly auteur: ModeText; readonly annee: ExampleText; readonly decennie: ModeText; readonly oeuvre: ExampleText; readonly melange: ModeText };
  readonly review: { readonly title: string; readonly placeholder: string; cardDesc(n: number): string; readonly column: string; readonly hint: string };
}

export type CityThemeId = 'villes-fr' | 'villes-es' | 'villes-de' | 'villes-it' | 'villes-uk' | 'villes-us';

/** Textes des thèmes universels, traduits dans chaque langue. Une clé absente est une erreur de compilation. */
export interface ThemeTexts {
  readonly categories: Readonly<Record<Category, string>>;
  readonly tableau: typeof tableau;
  readonly countries: typeof countries;
  readonly etats: typeof etats;
  readonly fleuvesUs: typeof fleuvesUs;
  readonly os: typeof os;
  readonly cinema: WorkTexts;
  readonly presidentsUs: LeaderTexts;
  readonly chanceliers: LeaderTexts;
  readonly cities: Readonly<Record<CityThemeId, CityTexts>>;
}

/** Textes du moteur (verdicts, résumés, erreurs). */
export type EngineTexts = typeof engine;
/** Textes des écrans. */
export type UiTexts = typeof home & typeof game & { readonly online: typeof online; readonly privacy: PrivacyTexts; readonly deletion: DeletionTexts };
