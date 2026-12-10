/* WordPress Dependencies */
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

/* Plugin Dependencies */
import { getBlockEditorConfig } from '@aktk/utils/config';
import { getItemSizeVariables, type ColumnItemEditProps } from './dimensions';
import { InspectorControls } from './inspector-controls';
import { TEMPLATE } from './config';
import './style-editor.scss';

/**
 * 子内部のロックを解除し、通常ブロックを自由に編集できるようにする。
 * @param props ブロックまたはパネルのプロパティ。
 */
export default function StickyColumnsItemEdit( props: ColumnItemEditProps ) {
	const blockProps = useBlockProps( {
		className: 'ystdtb-sticky-columns-item',
		style: getItemSizeVariables( props.attributes ),
	} );
	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートが使われる.
	// 7.2未満はブロックタイプ側のテンプレートを読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
		templateLock: false,
	} );

	return (
		<>
			<InspectorControls { ...props } />
			<div { ...innerBlocksProps } />
		</>
	);
}
