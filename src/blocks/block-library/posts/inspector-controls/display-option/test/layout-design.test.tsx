/**
 * WordPress Dependencies
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { addFilter, removeFilter } from '@wordpress/hooks';

/**
 * Plugin Dependencies
 */
import { LayoutDesign } from '../layout-design';
import type { ListTypeOption, PostsEditProps } from '../../../types';

const LIST_TYPES_FILTER = 'yStandardToolbox.blocks.posts.listTypes';
const TEST_NAMESPACE = 'ystandard-toolbox-test/posts-list-types';

/**
 * セレクトに表示されている選択肢の名前を取得する。
 *
 * @param select セレクト要素。
 * @return 選択肢の名前。
 */
const getOptionNames = ( select: HTMLElement ) =>
	Array.from( select.querySelectorAll( 'option' ) ).map(
		( option ) => option.textContent
	);

/**
 * 選択肢に「リッチ」を追加するフックを登録する。
 */
const addRichListType = () =>
	addFilter( LIST_TYPES_FILTER, TEST_NAMESPACE, ( listTypes ) => [
		...( listTypes as ListTypeOption[] ),
		{ name: 'リッチ', key: 'rich' },
	] );

const createProps = (
	overrides: Partial< PostsEditProps > = {}
): PostsEditProps => ( {
	attributes: {
		count: 6,
		countMobile: 3,
		orderby: 'date',
		order: 'DESC',
		listType: 'card',
		colMobile: 1,
		colTablet: 2,
		colPc: 3,
		showImg: true,
		thumbnailSize: 'medium',
		thumbnailRatio: '16-9',
		showDate: true,
		showCategory: true,
		showExcerpt: false,
		postType: 'post',
	},
	setAttributes: vi.fn(),
	clientId: 'test-client-id',
	isSelected: true,
	...overrides,
} );

describe( 'LayoutDesign', () => {
	it( 'デザイン選択肢が正しくレンダリングされる', () => {
		const props = createProps();
		render( <LayoutDesign { ...props } /> );
		// デスクトップ・モバイル両方のセレクトに選択肢があるため複数存在する.
		expect( screen.getAllByText( 'カード' ).length ).toBeGreaterThanOrEqual(
			1
		);
		expect( screen.getAllByText( 'リスト' ).length ).toBeGreaterThanOrEqual(
			1
		);
		expect(
			screen.getAllByText( 'シンプル' ).length
		).toBeGreaterThanOrEqual( 1 );
	} );

	it( 'デスクトップとモバイルで2つのセレクトが存在する', () => {
		const props = createProps();
		render( <LayoutDesign { ...props } /> );
		const selects = screen.getAllByRole( 'combobox' );
		expect( selects ).toHaveLength( 2 );
	} );

	it( 'デスクトップ用セレクトには空の選択肢がない', () => {
		const props = createProps();
		render( <LayoutDesign { ...props } /> );
		// デスクトップは useEmptyValue={ false } のため空の選択肢がない.
		const selects = screen.getAllByRole( 'combobox' );
		const desktopOptions = selects[ 0 ].querySelectorAll( 'option' );
		expect( desktopOptions ).toHaveLength( 3 );
	} );

	it( 'モバイル用セレクトには空の選択肢がある', () => {
		const props = createProps( {
			attributes: {
				...createProps().attributes,
				listTypeMobile: '',
			},
		} );
		render( <LayoutDesign { ...props } /> );
		// モバイルは useEmptyValue がデフォルト（true）のため空の選択肢がある.
		expect( screen.getByText( '----' ) ).toBeInTheDocument();
	} );

	it( 'デスクトップのセレクトを変更すると setAttributes が呼ばれる', () => {
		const props = createProps();
		render( <LayoutDesign { ...props } /> );
		const selects = screen.getAllByRole( 'combobox' );
		fireEvent.change( selects[ 0 ], { target: { value: 'list' } } );
		expect( props.setAttributes ).toHaveBeenCalledWith( {
			listType: 'list',
		} );
	} );

	it( 'モバイルのセレクトを変更すると setAttributes が呼ばれる', () => {
		const props = createProps();
		render( <LayoutDesign { ...props } /> );
		const selects = screen.getAllByRole( 'combobox' );
		fireEvent.change( selects[ 1 ], { target: { value: 'simple' } } );
		expect( props.setAttributes ).toHaveBeenCalledWith( {
			listTypeMobile: 'simple',
		} );
	} );

	it( 'モバイルで「----」を選択すると listTypeMobile が undefined になる', () => {
		const props = createProps( {
			attributes: {
				...createProps().attributes,
				listTypeMobile: 'list',
			},
		} );
		render( <LayoutDesign { ...props } /> );
		const selects = screen.getAllByRole( 'combobox' );
		// 空の値（「----」）を選択.
		fireEvent.change( selects[ 1 ], { target: { value: '' } } );
		expect( props.setAttributes ).toHaveBeenCalledWith( {
			listTypeMobile: undefined,
		} );
	} );

	describe( 'デザインの選択肢フック', () => {
		afterEach( () => {
			removeFilter( LIST_TYPES_FILTER, TEST_NAMESPACE );
		} );

		it( '追加した選択肢がデスクトップ・モバイルの両方に表示される', () => {
			addRichListType();
			render( <LayoutDesign { ...createProps() } /> );
			const selects = screen.getAllByRole( 'combobox' );
			expect( getOptionNames( selects[ 0 ] ) ).toEqual( [
				'カード',
				'リスト',
				'シンプル',
				'リッチ',
			] );
			expect( getOptionNames( selects[ 1 ] ) ).toEqual( [
				'----',
				'カード',
				'リスト',
				'シンプル',
				'リッチ',
			] );
		} );

		it( '追加した選択肢を選ぶと setAttributes に値が渡る', () => {
			addRichListType();
			const props = createProps();
			render( <LayoutDesign { ...props } /> );
			const selects = screen.getAllByRole( 'combobox' );
			fireEvent.change( selects[ 0 ], { target: { value: 'rich' } } );
			expect( props.setAttributes ).toHaveBeenCalledWith( {
				listType: 'rich',
			} );
		} );

		it( '保存済みの追加デザインが選択された状態で表示される', () => {
			addRichListType();
			const props = createProps();
			render(
				<LayoutDesign
					{ ...props }
					attributes={ {
						...props.attributes,
						listType:
							'rich' as PostsEditProps[ 'attributes' ][ 'listType' ],
					} }
				/>
			);
			expect( screen.getAllByRole( 'combobox' )[ 0 ] ).toHaveValue(
				'rich'
			);
		} );

		it( '選択肢を削除できる', () => {
			addFilter( LIST_TYPES_FILTER, TEST_NAMESPACE, ( listTypes ) =>
				( listTypes as ListTypeOption[] ).filter(
					( { key } ) => key !== 'simple'
				)
			);
			render( <LayoutDesign { ...createProps() } /> );
			const selects = screen.getAllByRole( 'combobox' );
			expect( getOptionNames( selects[ 0 ] ) ).toEqual( [
				'カード',
				'リスト',
			] );
		} );

		it( 'フックが配列以外を返した場合は標準の選択肢を表示する', () => {
			addFilter( LIST_TYPES_FILTER, TEST_NAMESPACE, () => undefined );
			render( <LayoutDesign { ...createProps() } /> );
			const selects = screen.getAllByRole( 'combobox' );
			expect( getOptionNames( selects[ 0 ] ) ).toEqual( [
				'カード',
				'リスト',
				'シンプル',
			] );
		} );

		it( '不正な項目を選択肢から除く', () => {
			addFilter( LIST_TYPES_FILTER, TEST_NAMESPACE, () => [
				null,
				{ label: 'リッチ', value: 'rich' },
				{ name: 'カード', key: 'card' },
			] );
			render( <LayoutDesign { ...createProps() } /> );
			const selects = screen.getAllByRole( 'combobox' );
			expect( getOptionNames( selects[ 0 ] ) ).toEqual( [ 'カード' ] );
		} );

		it( 'フック側で選択肢を書き換えても標準の選択肢に影響しない', () => {
			addFilter( LIST_TYPES_FILTER, TEST_NAMESPACE, ( listTypes ) => {
				( listTypes as ListTypeOption[] )[ 0 ].name = '変更後';
				return listTypes;
			} );
			const { unmount } = render( <LayoutDesign { ...createProps() } /> );
			expect(
				getOptionNames( screen.getAllByRole( 'combobox' )[ 0 ] )
			).toContain( '変更後' );
			unmount();

			removeFilter( LIST_TYPES_FILTER, TEST_NAMESPACE );
			render( <LayoutDesign { ...createProps() } /> );
			expect(
				getOptionNames( screen.getAllByRole( 'combobox' )[ 0 ] )
			).toEqual( [ 'カード', 'リスト', 'シンプル' ] );
		} );
	} );
} );
