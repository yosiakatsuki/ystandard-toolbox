/* WordPress Dependencies */
import { describe, expect, it } from 'vitest';
import { createBlock, parse, serialize } from '@wordpress/blocks';

/* Plugin Dependencies */
import { registerStickyColumnsTestBlocks } from '../../helpers/register-blocks';
import { getBlockFixtureHTML, writeBlockFixtureHTML } from '../../fixtures';

registerStickyColumnsTestBlocks();

const parentStyle = {
	color: { text: '#123456', background: '#eef2f6' },
	typography: { fontSize: '20px', lineHeight: '1.8' },
	spacing: {
		padding: { top: '24px', right: '16px', bottom: '24px', left: '16px' },
		margin: { top: '32px', bottom: '16px' },
	},
	border: { color: '#445566', style: 'solid', width: '2px', radius: '8px' },
	shadow: '0 2px 8px #00000033',
};

const childStyle = {
	color: {
		text: '#ffffff',
		gradient: 'linear-gradient(135deg,rgb(0,0,0) 0%,rgb(100,100,100) 100%)',
	},
	typography: { fontSize: '16px', lineHeight: '1.6' },
	spacing: {
		padding: { top: '0px', right: '12px', bottom: '20px', left: '12px' },
		margin: { top: '0px', bottom: '8px' },
	},
	border: { color: '#334455', style: 'dashed', width: '1px', radius: '4px' },
	shadow: '0 1px 4px #00000022',
};

/**
 * 装飾付きの親と、装飾あり・なしの子を組み合わせる。
 */
function createDecoratedColumns() {
	return createBlock( 'ystdtb/sticky-columns', { style: parentStyle }, [
		createBlock( 'ystdtb/sticky-columns-item', { style: childStyle } ),
		createBlock( 'ystdtb/sticky-columns-item' ),
	] );
}

describe( '追従カラムの標準装飾Supports', () => {
	it( '通常と端末別の間隔を親ごとに保存し、入れ子を再読込できる', () => {
		const style = {
			spacing: {
				blockGap: { top: 'var:preset|spacing|40', left: '2em' },
			},
			ystdtb: {
				stickyColumns: {
					responsive: {
						blockGap: {
							column: { tablet: '0' },
							row: { mobile: '12px' },
						},
					},
				},
			},
		};
		const inner = createBlock( 'ystdtb/sticky-columns', {}, [
			createBlock( 'ystdtb/sticky-columns-item' ),
			createBlock( 'ystdtb/sticky-columns-item' ),
		] );
		const outer = createBlock( 'ystdtb/sticky-columns', { style }, [
			createBlock( 'ystdtb/sticky-columns-item', {}, [ inner ] ),
			createBlock( 'ystdtb/sticky-columns-item' ),
		] );
		const html = serialize( outer );
		const basename = 'ystdtb__sticky-columns__spacing__responsive-gap';
		// この設定の保存結果をfixture生成時だけ記録する。
		if (
			process.env.GENERATE_MISSING_FIXTURES &&
			! getBlockFixtureHTML( basename ).file
		) {
			writeBlockFixtureHTML( basename, html + '\n' );
		}
		expect( html ).toBe( getBlockFixtureHTML( basename ).file );
		const container = document.createElement( 'div' );
		container.innerHTML = html;
		const [ parent, nested ] = container.querySelectorAll(
			'.ystdtb-sticky-columns'
		);
		expect(
			parent.style.getPropertyValue( '--ystdtb--columns--row-gap-base' )
		).toBe( 'var(--wp--preset--spacing--40)' );
		expect(
			parent.style.getPropertyValue(
				'--ystdtb--columns--column-gap-base'
			)
		).toBe( '2em' );
		expect(
			parent.style.getPropertyValue(
				'--ystdtb--columns--column-gap-tablet'
			)
		).toBe( '0px' );
		expect(
			parent.style.getPropertyValue( '--ystdtb--columns--row-gap-mobile' )
		).toBe( '12px' );
		expect( nested.getAttribute( 'style' ) ).toBeNull();
		const [ parsed ] = parse( html );
		expect( parsed.isValid ).toBe( true );
		expect( parsed.attributes.style ).toEqual( style );
		expect( serialize( parsed ) ).toBe( html );
	} );

	it( '親と子の追加CSSクラスをそれぞれの外枠へ保存し、再読込できる', () => {
		const block = createBlock(
			'ystdtb/sticky-columns',
			{ className: 'feature-layout wide-section' },
			[
				createBlock( 'ystdtb/sticky-columns-item', {
					className: 'sidebar',
				} ),
				createBlock( 'ystdtb/sticky-columns-item' ),
			]
		);
		const html = serialize( block );
		const container = document.createElement( 'div' );
		container.innerHTML = html;
		const parent = container.querySelector( '.ystdtb-sticky-columns' );
		const [ first, second ] = parent.children;
		expect(
			parent.matches( '.feature-layout.wide-section.has-sticky-first' )
		).toBe( true );
		expect( first.matches( '.ystdtb-sticky-columns-item.sidebar' ) ).toBe(
			true
		);
		expect( second.className ).toBe( 'ystdtb-sticky-columns-item' );
		expect( html ).not.toContain( 'wp-block-ystdtb-sticky-columns' );

		const [ parsed ] = parse( html );
		expect( parsed.isValid ).toBe( true );
		expect( parsed.innerBlocks[ 0 ].isValid ).toBe( true );
		expect( parsed.attributes.className ).toBe(
			'feature-layout wide-section'
		);
		expect( parsed.innerBlocks[ 0 ].attributes.className ).toBe(
			'sidebar'
		);
		expect( serialize( parsed ) ).toBe( html );
	} );

	it( '親子の外枠へ装飾を保存し、再読込しても設定を維持する', () => {
		const html = serialize( createDecoratedColumns() );
		const basename = 'ystdtb__sticky-columns__supports__decoration';
		const fixture = getBlockFixtureHTML( basename );

		// 明示的なfixture生成時だけ、新しい入力HTMLを用意する。
		if ( process.env.GENERATE_MISSING_FIXTURES && ! fixture.file ) {
			writeBlockFixtureHTML( basename, html + '\n' );
		}
		expect( html ).toBe( getBlockFixtureHTML( basename ).file );
		const [ block ] = parse( html );
		expect( block.isValid ).toBe( true );
		expect( block.attributes.style ).toEqual( parentStyle );
		expect( block.innerBlocks[ 0 ].isValid ).toBe( true );
		expect( block.innerBlocks[ 0 ].attributes.style ).toEqual( childStyle );
		expect( block.innerBlocks[ 1 ].attributes.style ).toBeUndefined();

		const container = document.createElement( 'div' );
		container.innerHTML = html;
		const parent = container.querySelector( '.ystdtb-sticky-columns' );
		const [ first, second ] = parent.children;
		expect( parent.children ).toHaveLength( 2 );
		expect( parent.style.fontSize ).toBe( '20px' );
		expect( parent.style.lineHeight ).toBe( '1.8' );
		expect( parent.style.color ).toBe( 'rgb(18, 52, 86)' );
		expect( parent.style.backgroundColor ).toBe( 'rgb(238, 242, 246)' );
		expect( parent.style.padding ).toBe( '24px 16px' );
		expect( parent.style.marginTop ).toBe( '32px' );
		expect( parent.style.marginBottom ).toBe( '16px' );
		expect( parent.style.marginLeft ).toBe( '' );
		expect( parent.style.borderWidth ).toBe( '2px' );
		expect( parent.style.borderStyle ).toBe( 'solid' );
		expect( parent.style.borderColor ).toBe( 'rgb(68, 85, 102)' );
		expect( parent.style.borderRadius ).toBe( '8px' );
		expect( parent.style.boxShadow ).toBe(
			'rgba(0, 0, 0, 0.2) 0px 2px 8px'
		);
		expect( first.style.background ).toContain( 'linear-gradient' );
		expect( first.style.paddingTop ).toBe( '0px' );
		expect( first.style.marginTop ).toBe( '0px' );
		expect( first.style.borderStyle ).toBe( 'dashed' );
		expect( first.style.boxShadow ).toBe(
			'rgba(0, 0, 0, 0.133) 0px 1px 4px'
		);
		expect( second.getAttribute( 'style' ) ).toBeNull();
		expect( html ).not.toContain( 'wp-block-ystdtb-sticky-columns' );
		expect( html ).not.toContain( 'sticky-columns-item__content' );
	} );

	it( '親の装飾を解除しても、子の装飾と構造を維持する', () => {
		const original = createDecoratedColumns();
		const cleared = createBlock(
			'ystdtb/sticky-columns',
			{},
			original.innerBlocks
		);
		const html = serialize( cleared );
		const [ block ] = parse( html );
		expect( block.isValid ).toBe( true );
		expect( block.attributes.style ).toBeUndefined();
		expect( block.innerBlocks ).toHaveLength( 2 );
		expect( block.innerBlocks[ 0 ].attributes.style ).toEqual( childStyle );
		expect( block.innerBlocks[ 1 ].attributes.style ).toBeUndefined();
	} );
} );
