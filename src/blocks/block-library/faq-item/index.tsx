import { MessageSquare } from 'react-feather';
/*
 * WordPress Dependencies
 */
import { registerBlockType } from '@wordpress/blocks';

/*
 * Aktk Dependencies
 */
import { COLORS } from '@aktk/block-components/config';
import { mergeDefaultAttributes } from '@aktk/block-components/utils/attributes';

/*
 * Plugin Dependencies
 */
import { CATEGORY } from '@aktk/blocks/config';
// @ts-ignore
import metadata from './block.json';
import edit from './edit';
import save from './save';
import { TEMPLATE } from './config';
import deprecated from './deprecated';
import './style.scss';

/**
 * FAQアイテムブロック登録
 */
export function registerFaqItemBlock() {
	const attributes = mergeDefaultAttributes(
		metadata.name,
		metadata.attributes
	);

	// @ts-ignore
	registerBlockType( metadata.name, {
		...metadata,
		...{
			icon: (
				// @ts-ignore
				<MessageSquare
					stroke={ COLORS.iconForegroundChild }
					style={ { fill: 'none' } }
				/>
			),
			category: CATEGORY.common,
			attributes,
			edit,
			save,
			// WordPress 7.2以降はここで指定したテンプレートが使われる。7.2未満では無視される.
			template: TEMPLATE,
			deprecated,
		},
	} );
}

registerFaqItemBlock();
