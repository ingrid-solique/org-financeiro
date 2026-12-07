import type { Plugin } from 'vite';

/**
 * Paleta Nexo aplicada ao tema lara-light-purple do PrimeReact.
 * O tema traz as cores escritas direto no CSS, então trocamos os roxos dele pelos do Nexo
 * ao carregar o arquivo, sem copiar o tema para o projeto.
 */
const PRIMARY_SCALE: Record<number, string> = {
  50: '#f8f0fe', 100: '#f1e3fd', 200: '#ddbdf6', 300: '#c08ceb', 400: '#9d45d7',
  500: '#7b00c2', 600: '#6900a6', 700: '#57008a', 800: '#45006e', 900: '#330052',
};

const COLOR_MAP: [RegExp, string][] = [
  [/#8b5cf6/gi, PRIMARY_SCALE[500]], // botões, links, foco ativo
  [/#7c3aed/gi, PRIMARY_SCALE[600]], // hover
  [/#6d28d9/gi, PRIMARY_SCALE[700]], // pressionado e texto de item selecionado
  [/#ddd6fe/gi, PRIMARY_SCALE[200]], // anel de foco
  [/#f5f3ff/gi, PRIMARY_SCALE[100]], // fundo de item selecionado (Roxo Suave)
  [/rgba\(139, 92, 246,/g, 'rgba(123, 0, 194,'],
];

export function nexoTheme(): Plugin {
  return {
    name: 'nexo-theme',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').includes('themes/lara-light-purple/theme.css')) return null;
      let css = code.replace(/--primary-(\d+):\s*#[0-9a-f]{6}/gi,
        (match, step: string) => (PRIMARY_SCALE[Number(step)] ? `--primary-${step}:${PRIMARY_SCALE[Number(step)]}` : match));
      for (const [from, to] of COLOR_MAP) css = css.replace(from, to);
      return { code: css, map: null };
    },
  };
}
