import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

/* Aktk Dependencies */
import { CodeInput } from './index';

/**
 * WordPress標準のコードエディターの代わりになる、最小限のモックを用意する。
 */
function mockCodeEditor() {
	let current = '';
	let onChange: ( editor: any, change: any ) => void = () => {};
	const codemirror = {
		getValue: () => current,
		setValue: vi.fn( ( value: string ) => {
			current = value;
			onChange( codemirror, { origin: 'setValue' } );
		} ),
		clearHistory: vi.fn(),
		toTextArea: vi.fn(),
		on: ( _: string, callback: typeof onChange ) => {
			onChange = callback;
		},
		type: ( value: string ) => {
			current = value;
			onChange( codemirror, { origin: '+input' } );
		},
	};
	const initialize = vi.fn( ( textarea: HTMLTextAreaElement ) => {
		current = textarea.value;
		return { codemirror };
	} );
	vi.stubGlobal( 'wp', { codeEditor: { initialize } } );
	return { codemirror, initialize };
}

describe( 'CodeInput', () => {
	afterEach( () => {
		vi.unstubAllGlobals();
	} );

	it( '入力した値を、最新のonChangeに渡す', () => {
		const { codemirror, initialize } = mockCodeEditor();
		const oldOnChange = vi.fn();
		const onChange = vi.fn();
		const { rerender } = render(
			<CodeInput label="CSS" value="a" onChange={ oldOnChange } />
		);
		rerender( <CodeInput label="CSS" value="a" onChange={ onChange } /> );

		codemirror.type( 'ab' );

		expect( initialize ).toHaveBeenCalledTimes( 1 );
		expect( oldOnChange ).not.toHaveBeenCalled();
		expect( onChange ).toHaveBeenCalledWith( 'ab' );
	} );

	it( '外から値が変わった場合は、onChangeを呼ばずに表示へ反映する', () => {
		const { codemirror } = mockCodeEditor();
		const onChange = vi.fn();
		const { rerender, unmount } = render(
			<CodeInput label="CSS" value="" onChange={ onChange } />
		);
		rerender( <CodeInput label="CSS" value="new" onChange={ onChange } /> );

		expect( codemirror.getValue() ).toBe( 'new' );
		expect( codemirror.clearHistory ).toHaveBeenCalled();
		expect( onChange ).not.toHaveBeenCalled();

		unmount();
		expect( codemirror.toTextArea ).toHaveBeenCalled();
	} );

	it( '標準のコードエディターが読み込まれない場合は、テキストエリアで編集できる', () => {
		vi.stubGlobal( 'wp', {} );
		const onChange = vi.fn();
		render( <CodeInput label="CSS" value="a" onChange={ onChange } /> );

		fireEvent.change( screen.getByRole( 'textbox', { name: 'CSS' } ), {
			target: { value: 'ab' },
		} );
		expect( onChange ).toHaveBeenCalledWith( 'ab' );
	} );
} );
