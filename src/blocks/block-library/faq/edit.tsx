/*
 * WordPress Dependencies
 */
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { useDispatch, useSelect } from '@wordpress/data';
/*
 * Plugin Dependencies
 */
import { getBlockEditorConfig } from '@aktk/utils/config';
import type { FaqEditProps } from './types';
import { getFaqClassNames, getFaqStyle } from './utils';
import { InspectorControls } from './inspector-controls';
import { TEMPLATE } from './config';
import './style-editor.scss';

/**
 * FAQブロック編集コンポーネント
 * @param props
 */
export default function FaqEdit( props: FaqEditProps ): JSX.Element {
	const { attributes, clientId } = props;

	// 子ブロックの属性を更新
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const innerBlockClientIds = useSelect(
		( select ) => {
			// @ts-ignore
			const { getBlockOrder } = select( 'core/block-editor' );
			// @ts-ignore
			return getBlockOrder( clientId );
		},
		[ clientId ]
	);

	/**
	 * 子ブロックの属性を一括更新
	 * @param childAttributes
	 */
	const updateChildAttributes = (
		childAttributes: Record< string, any >
	) => {
		// @ts-ignore.
		innerBlockClientIds.forEach( ( innerBlockClientId ) => {
			updateBlockAttributes( innerBlockClientId, childAttributes );
		} );
	};

	// BlockProps
	const blockProps = useBlockProps( {
		className: 'ystdtb-faq-wrap',
	} );

	// WordPress 7.2以降は、ブロックタイプに登録したテンプレートが使われる.
	// 7.2未満はブロックタイプ側のテンプレートを読まないため、従来どおり直接渡す.
	// 動作要件が7.2以上になったら、直接渡す処理と supportsBlockTypeTemplate の設定は削除できる.
	const supportsBlockTypeTemplate = !! getBlockEditorConfig(
		'supportsBlockTypeTemplate',
		false
	);
	const innerBlocksProps = useInnerBlocksProps(
		{
			className: getFaqClassNames( {
				...attributes,
			} ),
			style: getFaqStyle( {
				...attributes,
			} ),
		},
		{
			allowedBlocks: [ 'ystdtb/faq-item' ],
			...( supportsBlockTypeTemplate ? {} : { template: TEMPLATE } ),
			templateLock: 'all',
		}
	);

	const inspectorControlsProps = {
		...props,
		updateChildAttributes,
	};

	return (
		<>
			<InspectorControls { ...inspectorControlsProps } />

			<div { ...blockProps }>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
