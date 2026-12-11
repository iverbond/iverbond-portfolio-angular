/** Les deux facettes du portfolio. « all » = tout afficher. */
export type Facet = 'pro' | 'perso';
export type Lens = Facet | 'all';

export interface Profile {
  name: string;
  firstName: string;
  roles: string[];
  tagline: string;
  location: string;
  portrait: string;
  manifesto: string[];
  signature: string;
}

export interface Chapter {
  year: string;
  title: string;
  text: string;
  facet: Facet;
}

export interface Project {
  name: string;
  kind: string;
  pitch: string;
  role: string;
  stack: string[];
  url?: string;
  accent: string;
}

export interface Memory {
  src: string;
  title: string;
  caption: string;
  date: string;
  place: string;
  facet: Facet;
  /** Format de la vignette dans la grille. */
  shape?: 'tall' | 'wide' | 'square';
}

export interface Passion {
  icon: string;
  title: string;
  text: string;
}

export interface NowItem {
  label: string;
  value: string;
}

export interface Contact {
  email: string;
  links: { label: string; url: string }[];
}

export interface Portfolio {
  profile: Profile;
  chapters: Chapter[];
  projects: Project[];
  memories: Memory[];
  values: string[];
  passions: Passion[];
  now: NowItem[];
  contact: Contact;
}
