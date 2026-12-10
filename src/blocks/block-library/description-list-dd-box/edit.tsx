/**
 * WordPress dependencies.
 */
import {
	useInnerBlocksProps,
	useBlockProps,
	// @ts-ignore.
	__experimentalUseGradient as useGradient,
} from '@wordpress/block-editor';

/**
 * Block Dependencies.
 */
import { getBlockEditorConfig } from '@aktk/utils/config';
import type { DdBoxBlockProps } from './types';
import { getDdBoxBlockClasses, getDdBoxBlockStyles } from './utils';
import { InspectorControls } from './inspector-controls';
import { TEMPLATE } from './config';
import './style-editor.scss';

export default function Edit( props: DdBoxBlockProps ): JSX.Element {
	const { attributes } = props;
	const { gradientClass, gradientValue, setGradient } = useGradient();

	const blockProps = useBlockProps( {
		className: getDdBoxBlockClasses( {
			...attributes,
			gradient: gradientClass,
			customGradient: gradientValue,
		} ),
		style: getDdBoxBlockStyles( {
			...attributes,
			gradient: gradientClass,
			customGradient: gradientValue,
		} ),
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
		...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
	} );

	const inspectorControlsProps = {
		...props,
		gradientValue,
		setGradient,
	};

	return (
		<>
			<InspectorControls { ...inspectorControlsProps } />
			<dd { ...innerBlocksProps } />
		</>
	);
}
