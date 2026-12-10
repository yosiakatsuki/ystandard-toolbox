/* WordPress Dependencies */
import {
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
	useStyleOverride,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

/* Plugin Dependencies */
import { getBlockEditorConfig } from '@aktk/utils/config';
import { getLayoutKey, getEditorContainerCSS } from './layout';
import { getColumnWidthVariables } from './widths';
import { getGapVariables } from './gap';
import { InspectorControls } from './inspector-controls';
import { TEMPLATE } from './config';
import { getStickyColumnsClasses, getStickyOffsetStyle } from './utils';
import type { StickyColumnsEditProps } from './types';
import './style-editor.scss';

/**
 * 直下のカラム2個を固定し、同じ要素をレイアウトの親にする。
 * @param props 親ブロックの編集プロパティ。
 */
export default function StickyColumnsEdit( props: StickyColumnsEditProps ) {
	const key = getLayoutKey( props.attributes );
	const templateCSS = useSelect(
		( select ) =>
			select( blockEditorStore ).getSettings().ystdtbStickyColumnsQuery,
		[]
	);
	const widths = useSelect(
		( select ) => {
			const editor = select( blockEditorStore );
			return getColumnWidthVariables(
				editor
					.getBlockOrder( props.clientId )
					.map( ( id: string ) => editor.getBlockAttributes( id ) )
			);
		},
		[ props.clientId ]
	);
	useStyleOverride( { css: getEditorContainerCSS( key, templateCSS ) } );
	const blockProps = useBlockProps( {
		'data-collapse': key,
		style: {
			...widths,
			...getStickyOffsetStyle( props.attributes ),
			...getGapVariables( props.attributes ),
		},
		className: getStickyColumnsClasses( props.attributes ),
	} );
	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートが使われる.
	// 7.2未満はブロックタイプ側のテンプレートを読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: [ 'ystdtb/sticky-columns-item' ],
		...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
		templateLock: 'all',
		renderAppender: false,
	} );

	return (
		<>
			<InspectorControls { ...props } />
			<div { ...innerBlocksProps } />
		</>
	);
}
