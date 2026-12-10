import classnames from 'classnames';
/**
 * WordPress dependencies.
 */
import {
	useInnerBlocksProps,
	useBlockProps,
	InnerBlocks,
} from '@wordpress/block-editor';
import { useEffect } from '@wordpress/element';
/**
 * Block dependencies.
 */
import { getBlockEditorConfig } from '@aktk/utils/config';
import { InspectorControls } from './inspector-controls';
import { BlockControls } from './block-controls';
import {
	getSliderBlockClasses,
	getSliderContainerClasses,
	getSliderWrapBorderStyles,
	getSliderWrapClasses,
} from './utils';
import type { SliderEditProps } from './types';
import { TEMPLATE } from './config';
import './style-editor.css';

const ALLOWED_BLOCKS = [
	'core/image',
	'core/cover',
	'core/video',
	'ystdtb/slider-item',
];

export default function Edit( props: SliderEditProps ): JSX.Element {
	const { attributes, setAttributes, clientId } = props;
	const { previewType, previewColumns, sliderId } = attributes;

	// sliderIdを設定
	useEffect( () => {
		if ( ! sliderId ) {
			const splitId = clientId.split( '-' );
			setAttributes( {
				sliderId: splitId.length ? splitId[ 0 ] : clientId,
			} );
		}
	}, [] );

	// 編集ブロック
	const blockProps = useBlockProps( {
		className: classnames(
			'ystdtb-slider-edit',
			`is-preview--${ previewType || 'grid' }`
		),
		style: {
			// グリッドプレビューの列数
			'--ystdtb-slider-preview-columns': previewColumns || 2,
		} as React.CSSProperties,
	} );

	// スライダーブロック
	const sliderBlockProps = {
		className: getSliderBlockClasses(),
	};
	// スライダーラップ
	const sliderWrapProps = {
		className: classnames(
			getSliderWrapClasses( attributes ),
			'is-edit'
		),
		// 角丸は保存時と同じく、スライダー本体に付ける
		style: getSliderWrapBorderStyles( attributes ),
	};
	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートが使われる.
	// 7.2未満はブロックタイプ側のテンプレートを読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	// インナーブロックス
	const innerBlocksProps = useInnerBlocksProps(
		{
			className: getSliderContainerClasses(),
		},
		{
			allowedBlocks: ALLOWED_BLOCKS,
			...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
			orientation: 'horizontal',
			renderAppender: InnerBlocks.ButtonBlockAppender,
		}
	);

	return (
		<>
			<BlockControls { ...props } />
			<InspectorControls { ...props } />

			{ /* ブロック */ }
			<div { ...blockProps }>
				{ /* スライダー本体 */ }
				<div { ...sliderBlockProps }>
					<div { ...sliderWrapProps }>
						<div { ...innerBlocksProps } />
					</div>
				</div>
			</div>
		</>
	);
}
