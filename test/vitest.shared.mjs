/**
 * unit / integration テストで共通の Vitest 設定
 */
import { fileURLToPath } from 'node:url';
import { transformWithOxc } from 'vite';

export const rootDir = fileURLToPath( new URL( '../', import.meta.url ) );

/**
 * JSX の変換プラグイン
 *
 * src には JSX を含む .js ファイルがあり、webpack では問題なく扱えるため、
 * ファイル名は変えずにテスト側で JSX として読む。
 * tsconfig.json の jsx が preserve のため、.tsx もここで変換する。
 */
export const jsxPlugin = {
	name: 'aktk-jsx',
	enforce: 'pre',
	transform( code, id ) {
		const path = id.split( '?' )[ 0 ];
		// node_modules 内のファイルはそのまま Vite に任せる.
		if (
			! /\.(jsx?|tsx)$/.test( path ) ||
			path.includes( '/node_modules/' )
		) {
			return undefined;
		}
		return transformWithOxc( code, path, {
			lang: path.endsWith( '.tsx' ) ? 'tsx' : 'jsx',
			jsx: { runtime: 'automatic' },
			// 型としてだけ使う import は読み込まない.
			typescript: { onlyRemoveTypeImports: false },
		} );
	},
};

/**
 * src 配下のパスの別名
 */
export const aktkAliases = [
	{
		find: /^@aktk\/block-components\/(.+)/,
		replacement: `${ rootDir }src/aktk-block-components/$1`,
	},
	{
		find: /^@aktk\/plugin-settings\/(.+)/,
		replacement: `${ rootDir }src/plugin-settings/$1`,
	},
	{
		find: /^@aktk\/blocks\/(.+)/,
		replacement: `${ rootDir }src/blocks/$1`,
	},
	{
		find: /^@aktk\/helper\/(.+)/,
		replacement: `${ rootDir }src/js/helper/$1`,
	},
	{
		find: /^@aktk\/config\/(.+)/,
		replacement: `${ rootDir }src/js/config/$1`,
	},
	{
		find: /^@aktk\/components\/(.+)/,
		replacement: `${ rootDir }src/blocks/components/$1`,
	},
	{
		find: /^@aktk\/controls\/(.+)/,
		replacement: `${ rootDir }src/blocks/controls/$1`,
	},
	{
		find: /^@aktk\/utils\/(.+)/,
		replacement: `${ rootDir }src/blocks/utils/$1`,
	},
	{
		find: /^@aktk\/function\/(.+)/,
		replacement: `${ rootDir }src/blocks/function/$1`,
	},
	{ find: /^@aktk\/api$/, replacement: `${ rootDir }src/blocks/api` },
];
