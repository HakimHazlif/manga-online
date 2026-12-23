export {};

declare global {
  interface String {
    slugify(replaceBy: string = '-'): string;
  }
}
