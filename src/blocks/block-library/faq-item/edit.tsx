import { ChevronDown } from 'react-feather';
/*
 * WordPress Dependencies
 */
import {
	useBlockProps,
	useInnerBlocksProps,
	__experimentalUseColorProps as useColorProps,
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
import { FaqItemBlockControls } from './block-controls';
import type { FaqItemEditProps } from './types';
import { TEMPLATE } from './config';

import './style-editor.scss';

/**
 * FAQアイテムブロック編集コンポーネント
 * @param props
 */
function FaqItemEdit( props: FaqItemEditProps ) {
	const { attributes } = props;
	const { faqType } = attributes;
	// コアの文字色だけを本文へ適用し、ラベルや開閉ボタンへの継承を避ける.
	const contentsColorProps = useColorProps( {
		textColor: attributes.textColor,
		style: { color: { text: attributes.style?.color?.text } },
	} );

	// FAQアイテムブロックProps
	const blockProps = useBlockProps( {
		className: getItemClasses( attributes ),
		style: getItemStyles( attributes ),
	} );

	// FAQラベルのクラス名とスタイル
	const labelProps = {
		className: getLabelClasses( attributes ),
		style: getLabelStyles( attributes ),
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
			className: getContentsClasses( attributes ),
			style: {
				...getContentsStyles( attributes ),
				...contentsColorProps.style,
			},
		},
		{
			templateLock: false,
			...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
		}
	);

	// アコーディオン矢印のクラス名とスタイル
	const accordionArrowProps = {
		className: getAccordionArrowClasses( attributes ),
		style: getAccordionArrowStyles( attributes ),
	};

	return (
		<>
			<FaqItemBlockControls { ...props } />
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

export default FaqItemEdit;
