/**
 * integration テスト用 Vitest 設定
 *
 * Gutenberg コアと同じく test/integration/fixtures/blocks/ 配下の HTML/JSON ペアを
 * parse / serialize して比較する fixture-based test を実行する。
 */
import { defineConfig } from 'vitest/config';
import { aktkAliases, reactPlugin, rootDir } from '../vitest.shared.mjs';

export default defineConfig( {
	root: rootDir,
	plugins: [ reactPlugin ],
	resolve: {
		alias: aktkAliases,
	},
	test: {
		environment: 'jsdom',
		globals: false,
		setupFiles: [
			'./test/setup-console.js',
			'./test/integration/setup-tests.js',
		],
		include: [ 'test/integration/**/*.test.{js,jsx,ts,tsx}' ],
		server: {
			deps: {
				// @wordpress パッケージは import 属性なしで JSON を読み込むため、Node ではなく Vite で変換する.
				inline: [ /@wordpress\// ],
			},
		},
	},
} );
