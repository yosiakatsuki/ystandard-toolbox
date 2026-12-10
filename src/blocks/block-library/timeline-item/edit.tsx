/**
 * WordPress
 */
import { useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';
/**
 * Aktk Dependencies.
 */
import { SvgIcon } from '@aktk/block-components/components/svg-icon';
import { getBlockEditorConfig } from '@aktk/utils/config';
/**
 * Block dependencies.
 */
import { InspectorControls } from './inspector-controls';
import type { TimeLineItemProps } from './types';
import { TEMPLATE } from './config';
import './style-editor.scss';
import {
	getLabelClasses,
	getLabelContentClasses,
	getLabelStyles,
	getTimelineContentClasses,
	getTimelineContentStyles,
	getTimelineItemClasses,
	getTimelineItemStyles,
} from '@aktk/blocks/block-library/timeline-item/utils';

export default function Edit( props: TimeLineItemProps ) {
	const { attributes } = props;

	const { labelType, labelContents } = attributes;

	const _labelType = labelType || '';

	const blockProps = useBlockProps( {
		className: getTimelineItemClasses( attributes ),
		style: getTimelineItemStyles( attributes ),
	} );

	const labelClasses = getLabelClasses( attributes );
	const labelStyles = getLabelStyles( attributes );

	const labelContentsClasses = getLabelContentClasses( attributes );

	const contentsClass = getTimelineContentClasses( attributes );
	const contentsStyle = getTimelineContentStyles( attributes );

	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートが使われる.
	// 7.2未満はブロックタイプ側のテンプレートを読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	// InnerBlocks Props.
	const innerBlocksProps = useInnerBlocksProps(
		{
			className: contentsClass,
			style: contentsStyle,
		},
		{
			// @ts-ignore
			...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
		}
	);

	return (
		<>
			<InspectorControls { ...props } />
			<div { ...blockProps }>
				<div className={ labelClasses } style={ labelStyles }>
					<span className={ labelContentsClasses }>
						{ 'text' === _labelType && <>{ labelContents }</> }
						{ 'icon' === _labelType && (
							<SvgIcon name={ labelContents } />
						) }
					</span>
				</div>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
