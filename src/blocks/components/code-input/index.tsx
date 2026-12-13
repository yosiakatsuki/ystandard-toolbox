/**
 * WordPress Dependencies
 */
import { useEffect, useRef } from '@wordpress/element';

/**
 * Components Dependencies
 */
import './style-editor.scss';

/**
 * CodeInput コンポーネントのプロパティ型定義
 */
interface CodeInputProps {
	value: string;
	label: string;
	minHeight?: string;
	maxHeight?: string;
	onChange: ( value: string ) => void;
}

/**
 * WordPress標準のコードエディターを使った入力欄
 *
 * 言語などの設定はPHP側の wp_enqueue_code_editor() で渡す。
 * プロフィールで構文のハイライトを無効にしている場合は、通常のテキストエリアで表示する。
 *
 * @param props           プロパティ。
 * @param props.value     入力値。
 * @param props.label     読み上げ用のラベル。
 * @param props.minHeight 最小の高さ。
 * @param props.maxHeight 最大の高さ。
 * @param props.onChange  入力値が変わったときの処理。
 */
export function CodeInput( {
	value,
	label,
	minHeight = '200px',
	maxHeight = '500px',
	onChange,
}: CodeInputProps ): JSX.Element {
	const textareaRef = useRef< HTMLTextAreaElement >( null );
	const editorRef = useRef< any >( null );
	// エディターを作り直さずに、常に最新のonChangeを呼び出す.
	const onChangeRef = useRef( onChange );
	onChangeRef.current = onChange;

	useEffect( () => {
		const initialize = () => {
			// @ts-ignore
			const codeEditor = window.wp?.codeEditor;
			if ( ! codeEditor || ! textareaRef.current ) {
				return;
			}
			const { codemirror } = codeEditor.initialize( textareaRef.current, {
				codemirror: { screenReaderLabel: label },
			} );
			codemirror.on( 'change', ( editor: any, change: any ) => {
				// 外から渡された値の反映では、変更を通知しない.
				if ( 'setValue' !== change.origin ) {
					onChangeRef.current( editor.getValue() );
				}
			} );
			editorRef.current = codemirror;
		};

		// 標準のコードエディターは、ページの読み込みが終わる前の初期化に対応していない.
		if ( 'loading' === document.readyState ) {
			document.addEventListener( 'DOMContentLoaded', initialize );
		} else {
			initialize();
		}

		return () => {
			document.removeEventListener( 'DOMContentLoaded', initialize );
			editorRef.current?.toTextArea();
			editorRef.current = null;
		};
		// 入力中のエディターを作り直さないよう、最初の表示時だけ初期化する.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	useEffect( () => {
		const editor = editorRef.current;
		if ( editor && editor.getValue() !== value ) {
			editor.setValue( value );
			// 「元に戻す」で、値を渡す前の空の状態まで戻らないようにする.
			editor.clearHistory();
		}
	}, [ value ] );

	return (
		<div
			className="aktk-code-input"
			style={
				{
					'--aktk-code-input--min-height': minHeight,
					'--aktk-code-input--max-height': maxHeight,
				} as React.CSSProperties
			}
		>
			<textarea
				ref={ textareaRef }
				aria-label={ label }
				value={ value }
				onChange={ ( event ) => onChange( event.target.value ) }
			/>
		</div>
	);
}
