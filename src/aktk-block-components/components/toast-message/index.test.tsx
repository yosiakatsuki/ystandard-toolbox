import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from '@testing-library/react';

/* Aktk Dependencies */
import { notifyError, notifySuccess, ToastContainer } from './index';

// 通知ストアと標準のスナックバーを実際に動かすため、共通設定のモックを解除する.
vi.unmock( '@wordpress/components' );
vi.unmock( '@wordpress/data' );
vi.unmock( '@wordpress/element' );
vi.unmock( '@wordpress/i18n' );

/** 読み上げ用の要素を除き、スナックバーの中だけを検索する。 */
const toast = () => within( screen.getByTestId( 'snackbar-list' ) );

/**
 * メッセージが画面からなくなるまで待つ。
 *
 * @param message 消えるメッセージ。
 */
async function waitForRemoval( message: string ) {
	vi.useRealTimers();
	await waitFor( () => expect( toast().queryByText( message ) ).toBeNull() );
}

describe( 'トーストメッセージ', () => {
	beforeEach( () => {
		// jsdomでは消えるアニメーションが終わらないため、動きを減らす設定で表示する.
		vi.stubGlobal( 'matchMedia', ( query: string ) => ( {
			matches: query.includes( 'prefers-reduced-motion' ),
			media: query,
			addEventListener: () => {},
			removeEventListener: () => {},
			addListener: () => {},
			removeListener: () => {},
		} ) );
	} );

	afterEach( () => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	} );

	it( '成功メッセージは自動で消える', async () => {
		vi.useFakeTimers();
		render( <ToastContainer /> );

		act( () => notifySuccess() );
		expect( toast().getByText( '更新しました。' ) ).toBeTruthy();

		await act( () => vi.advanceTimersByTimeAsync( 15000 ) );
		await waitForRemoval( '更新しました。' );
	} );

	it( '失敗メッセージは閉じるまで残る', async () => {
		vi.useFakeTimers();
		render( <ToastContainer /> );

		act( () => notifyError( '保存できませんでした。' ) );
		await act( () => vi.advanceTimersByTimeAsync( 15000 ) );
		expect( toast().getByText( '保存できませんでした。' ) ).toBeTruthy();

		fireEvent.click(
			screen.getByRole( 'button', { name: 'Dismiss this notice' } )
		);
		await waitForRemoval( '保存できませんでした。' );
	} );

	it( '成功すると、残っている失敗メッセージを消す', async () => {
		render( <ToastContainer /> );

		act( () => notifyError( '保存できませんでした。' ) );
		act( () => notifySuccess() );

		await waitForRemoval( '保存できませんでした。' );
		expect( toast().getByText( '更新しました。' ) ).toBeTruthy();
	} );
} );
