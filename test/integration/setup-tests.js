/**
 * integration テスト用セットアップ
 *
 * fixture-based test では実際の @wordpress/blocks / @wordpress/block-editor を
 * 使って parse / serialize / validate を動かす。
 */
import { vi } from 'vitest';
import '@testing-library/jest-dom/vitest';

global.fetch = vi.fn( () =>
	Promise.resolve( {
		json: () => Promise.resolve( {} ),
	} )
);

// ystdtbIconList モック.
// box などの save() で `<SVGIcon>` → `getIconSvg()` → `window.ystdtbIconList.find(...)`
// が呼ばれるため、fixture で使われるアイコン名分の実 SVG を用意する.
// SVG 文字列は dangerouslySetInnerHTML で挿入されるため、fixture .html と一致させる.
global.window.ystdtbIconList = [
	{
		name: 'star',
		icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-star"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
	},
];
