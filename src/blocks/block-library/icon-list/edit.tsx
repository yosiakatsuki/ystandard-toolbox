/*
 * WordPress Dependencies
 */
import {
	useInnerBlocksProps,
	withColors,
	useBlockProps,
} from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';

/*
 * Block Dependencies
 */
import { getBlockEditorConfig } from '@aktk/utils/config';
import type { IconListEditProps } from './types';
import { getBlockClasses, getBlockStyles } from './utils';
import { InspectorControls } from './inspector-controls';
import { TEMPLATE } from './config';
import './style-editor.scss';

const DEFAULT_BLOCK = {
	name: 'ystdtb/icon-list-item',
};

// @ts-ignore.
function Edit( props: IconListEditProps ): JSX.Element {
	const { attributes, iconColor } = props;
	const blockProps = useBlockProps( {
		className: getBlockClasses( {
			...attributes,
			iconColor: '',
		} ),
		style: getBlockStyles( {
			...attributes,
			iconColor: '',
			customIconColor: iconColor?.color,
		} ),
	} );
	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートと挿入時の選択設定が使われる.
	// 7.2未満はブロックタイプ側の設定を読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		defaultBlock: DEFAULT_BLOCK,
		directInsert: true,
		allowedBlocks: [ 'ystdtb/icon-list-item' ],
		...( supportsBlockTypeTemplate
			? {}
			: { template: TEMPLATE, templateInsertUpdatesSelection: true } ),
		templateLock: false,
		__experimentalCaptureToolbars: true,
	} );
	return (
		<>
			<InspectorControls { ...props } />
			<ul { ...innerBlocksProps } />
		</>
	);
}

export default compose( [
	withColors( {
		iconColor: 'iconFontColor',
	} ),
] )( Edit );
