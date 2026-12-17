/* Les types du moteur WebGL2 (moteur.js). */
export interface Camera { eye: number[]; target: number[]; fov: number; roll: number }
export interface Cle extends Camera { at: number }
export interface Presse {
  max: number;
  construire(l: number, h: number, marge: number): void;
  imprimer(image: HTMLCanvasElement, hauteur: number): void;
  taille(l: number, h: number, dpr: number): void;
  dessiner(etat: { cam: Camera; course: number; vitesse: number; plat: number; temps: number }): void;
  passage(l: number, h: number, marge: number): { s1: number; s2: number; y: number; z: number };
  fin(l: number, h: number, marge: number): { y: number; z: number };
  plier(k: number): void;
  liberer(): void;
}
export const FOV: number;
export function cles(l: number, h: number): Cle[];
export function trajet(cles: Cle[], t: number): Camera;
export function creerPresse(toile: HTMLCanvasElement): Presse | null;
