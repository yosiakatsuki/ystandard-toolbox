/**
 * 想定外の console 出力を検出する unit / integration 共通セットアップ
 *
 * ブロックの検証警告や React の警告を見逃さないよう、出力が残ったテストを失敗させる。
 * 出力が想定どおりの場合は、テスト内で検証したうえで mockClear() を呼ぶ。
 */
import { afterEach, beforeEach, expect, vi } from 'vitest';

const METHODS = [ 'error', 'info', 'log', 'warn' ];
let spies = [];

beforeEach( () => {
	spies = METHODS.map( ( method ) =>
		vi.spyOn( console, method ).mockImplementation( () => {} )
	);
} );

afterEach( () => {
	const calls = spies.map( ( spy ) => [ ...spy.mock.calls ] );
	spies.forEach( ( spy ) => spy.mockRestore() );
	METHODS.forEach( ( method, index ) => {
		expect(
			calls[ index ],
			`想定外の console.${ method } が出力されました`
		).toEqual( [] );
	} );
} );
