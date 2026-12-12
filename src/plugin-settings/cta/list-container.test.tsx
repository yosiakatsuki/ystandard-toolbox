import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

/* Plugin Dependencies */
import ListContainer from './list-container';

/** 並べ替え対象のCTA項目を用意する。 */
const createItems = () =>
	[ 'a', 'b', 'c' ].map( ( id, index ) => ( {
		id,
		label: `CTA ${ id }`,
		enable: true,
		priority: ( index + 1 ) * 10,
	} ) );

/**
 * キーボード操作で先頭の項目を持ち上げ、指定キーを押してから確定する。
 *
 * @param keyCode 持ち上げた後に押すキー。
 */
async function dragFirstItem( keyCode: number ) {
	const handle = screen
		.getByText( 'CTA a' )
		.closest( '.ystdtb-settings-cta__list-item' ) as HTMLElement;
	handle.focus();
	for ( const code of [ 32, keyCode, 32 ] ) {
		fireEvent.keyDown( handle, { keyCode: code } );
		// ドラッグ状態の反映と、確定後のアニメーションの完了を待つ.
		await act( () => new Promise( ( r ) => setTimeout( r, 50 ) ) );
	}
	fireEvent.transitionEnd( handle, { propertyName: 'transform' } );
}

describe( 'CTAの並べ替え', () => {
	it( 'ドラッグした項目の順序とpriorityを更新する', async () => {
		const setItems = vi.fn();
		render(
			<ListContainer
				items={ createItems() }
				setItems={ setItems }
				position="header"
				tabName="header"
			/>
		);

		await dragFirstItem( 40 );

		expect( setItems ).toHaveBeenCalledTimes( 1 );
		expect(
			setItems.mock.calls[ 0 ][ 0 ].map(
				( item: { id: string; priority: number } ) => [
					item.id,
					item.priority,
				]
			)
		).toEqual( [
			[ 'b', 10 ],
			[ 'a', 20 ],
			[ 'c', 30 ],
		] );
	} );
} );
