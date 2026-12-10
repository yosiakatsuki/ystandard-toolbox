/**
 * WordPress dependencies.
 */
import { useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';
/**
 * Block dependencies.
 */
import { getBlockEditorConfig } from '@aktk/utils/config';
import type { DlColumnBlockProps } from './types';
import { getDlColumnClasses, getDtColumnStyles } from './utils';
import { InspectorControls } from './inspector-controls';
import { TEMPLATE } from './config';
import './style-editor.scss';

const ALLOWED_BLOCKS = [
	'ystdtb/description-list-dt',
	'ystdtb/description-list-dd-box',
];

export default function Edit( props: DlColumnBlockProps ) {
	const { attributes } = props;
	const blockProps = useBlockProps( {
		className: getDlColumnClasses( attributes ),
		style: getDtColumnStyles( attributes ),
	} );
	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートが使われる.
	// 7.2未満はブロックタイプ側のテンプレートを読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	// InnerBlocks Props.
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: ALLOWED_BLOCKS,
		// @ts-ignore.
		...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
		templateLock: 'all',
	} );
	return (
		<>
			<InspectorControls { ...props } />
			<div { ...innerBlocksProps } />
		</>
	);
}
