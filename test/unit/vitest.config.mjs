/**
 * unit テスト用 Vitest 設定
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
		setupFiles: [ './test/setup-console.js', './test/unit/setup-tests.js' ],
		include: [
			'src/aktk-block-components/**/*.test.{js,jsx,ts,tsx}',
			'src/post-settings/**/*.test.{js,jsx,ts,tsx}',
			'src/plugin-settings/**/*.test.{js,jsx,ts,tsx}',
			'src/blocks/components/**/*.test.{js,jsx,ts,tsx}',
			'src/blocks/block-library/**/*.test.{js,jsx,ts,tsx}',
		],
	},
} );
