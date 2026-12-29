// Dokleja podstawę adresu: lokalnie "/", na GitHub Pages "/SKZ/".
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const to = (path: string) => base + path;
