import { ChevronDown } from 'react-feather';
/*
 * WordPress Dependencies
 */
import {
	useBlockProps,
	useInnerBlocksProps,
	withColors,
} from '@wordpress/block-editor';
/*
 * Plugin Dependencies
 */
import { getBlockEditorConfig } from '@aktk/utils/config';
import {
	getLabelClasses,
	getLabelStyles,
	getItemClasses,
	getItemStyles,
	getContentsClasses,
	getContentsStyles,
	getAccordionArrowClasses,
	getAccordionArrowStyles,
} from './utils';
import { InspectorControls } from './inspector-controls';
import type { FaqItemEditProps } from './types';
import { compose } from '@wordpress/compose';
import { TEMPLATE } from './config';

import './style-editor.scss';

/**
 * FAQアイテムブロック編集コンポーネント
 * @param props
 */
function FaqItemEdit( props: FaqItemEditProps ) {
	const {
		attributes,
		faqTextColor,
		faqBackgroundColor,
		faqBorderColor,
		labelColor,
		labelBackgroundColor,
		labelBorderColor,
		accordionArrowColor,
	} = props;
	const { faqType, labelBorderSize } = attributes;

	// FAQアイテムブロックProps
	const blockProps = useBlockProps( {
		className: getItemClasses( {
			...attributes,
			customFaqBackgroundColor: faqBackgroundColor?.color,
			customFaqBorderColor: faqBorderColor?.color,
		} ),
		style: getItemStyles( {
			...attributes,
			customFaqBackgroundColor: faqBackgroundColor?.color,
			customFaqBorderColor: faqBorderColor?.color,
		} ),
	} );

	// FAQラベルのクラス名とスタイル
	const labelProps = {
		className: getLabelClasses( {
			...attributes,
			customLabelColor: labelColor.color,
			customLabelBackgroundColor: labelBackgroundColor?.color,
			customLabelBorderColor: labelBorderColor?.color,
			labelBorderSize,
		} ),
		style: getLabelStyles( {
			...attributes,
			customLabelColor: labelColor.color,
			customLabelBackgroundColor: labelBackgroundColor?.color,
			customLabelBorderColor: labelBorderColor?.color,
		} ),
	};

	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートが使われる.
	// 7.2未満はブロックタイプ側のテンプレートを読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	// FAQコンテンツのInnerBlocksProps
	const innerBlocksProps = useInnerBlocksProps(
		{
			className: getContentsClasses( {
				...attributes,
				customFaqTextColor: faqTextColor?.color,
			} ),
			style: getContentsStyles( {
				...attributes,
				customFaqTextColor: faqTextColor?.color,
			} ),
		},
		{
			templateLock: false,
			...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
		}
	);

	// アコーディオン矢印のクラス名とスタイル
	const accordionArrowProps = {
		className: getAccordionArrowClasses( {
			...attributes,
			customAccordionArrowColor: accordionArrowColor?.color,
		} ),
		style: getAccordionArrowStyles( {
			...attributes,
			customAccordionArrowColor: accordionArrowColor?.color,
		} ),
	};

	return (
		<>
			<InspectorControls { ...props } />

			<div { ...blockProps }>
				<div { ...labelProps }>
					<span className="ystdtb-faq-item__label-text">
						{ faqType }
					</span>
				</div>
				<div { ...innerBlocksProps } />
				{ 'q' === faqType && (
					<div { ...accordionArrowProps }>
						{ /* @ts-ignore */ }
						<ChevronDown />
					</div>
				) }
			</div>
		</>
	);
}

export default compose( [
	withColors( {
		faqTextColor: 'color',
		faqBackgroundColor: 'backgroundColor',
		faqBorderColor: 'borderColor',
		labelColor: 'color',
		labelBackgroundColor: 'backgroundColor',
		labelBorderColor: 'borderColor',
		accordionArrowColor: 'color',
	} ),
] )( FaqItemEdit );
