import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

/* Plugin Dependencies */
import ModalReset from './modal-reset';
import { CtaContext } from './index';

// index.tsxは読み込むと画面を描画するため、Contextだけに置き換える.
vi.mock( './index', async () => {
	const { createContext } = await import( '@wordpress/element' );
	return { CtaContext: createContext( {} ) };
} );

// 共通のモックにないsprintfとModalを使うため、本物を読み込む.
vi.mock( '@wordpress/i18n', async ( importOriginal ) => importOriginal() );
vi.mock( '@wordpress/components', async ( importOriginal ) =>
	importOriginal()
);

const DEFAULT_CTA = {
	header: [ { id: 'title' }, { id: 'meta' } ],
	footer: [ { id: 'author' }, { id: 'paging' } ],
};

vi.mock( '@aktk/plugin-settings/utils/setting', () => ( {
	getPluginSetting: ( name: string ) =>
		'ctaDefault' === name
			? { post: DEFAULT_CTA, page: DEFAULT_CTA }
			: [ { key: 'post', name: '投稿' } ],
} ) );

/** 初期値から並べ替えた設定。 */
const CUSTOM_CTA = {
	header: [ { id: 'meta' }, { id: 'title' } ],
	footer: [ { id: 'paging' }, { id: 'author' } ],
};

/**
 * リセットを実行し、保存に渡された設定を返す。
 *
 * @param selectedTab 選択中のタブ。
 * @param ctaItems    保存済みの設定。
 */
function reset( selectedTab: string, ctaItems: object ) {
	const onClickUpdate = vi.fn();
	const Provider = ( CtaContext as any ).Provider;
	render(
		<Provider
			value={ {
				ctaItems,
				setCtaItems: vi.fn(),
				selectPostType: 'post',
				selectedTab,
				setIsResetModalOpen: vi.fn(),
			} }
		>
			<ModalReset onClickUpdate={ onClickUpdate } />
		</Provider>
	);
	fireEvent.click( screen.getByRole( 'button', { name: 'リセット' } ) );
	return onClickUpdate.mock.calls[ 0 ][ 0 ];
}

describe( 'CTA設定のリセット', () => {
	it( 'フッターを開いているときは、フッターだけを初期値に戻す', () => {
		expect(
			reset( 'footer', { post: CUSTOM_CTA, page: CUSTOM_CTA } )
		).toEqual( {
			post: { header: CUSTOM_CTA.header, footer: DEFAULT_CTA.footer },
			page: CUSTOM_CTA,
		} );
	} );

	it( 'ヘッダーを開いているときは、ヘッダーだけを初期値に戻す', () => {
		expect( reset( 'header', { post: CUSTOM_CTA } ) ).toEqual( {
			post: { header: DEFAULT_CTA.header, footer: CUSTOM_CTA.footer },
		} );
	} );

	it( '保存したことがない投稿タイプは、両方のタブが初期値になる', () => {
		expect( reset( 'header', {} ) ).toEqual( { post: DEFAULT_CTA } );
	} );
} );
