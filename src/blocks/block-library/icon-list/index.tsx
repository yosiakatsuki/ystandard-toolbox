import { List } from 'react-feather';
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
import transforms from './transforms';
import './style.scss';

/**
 * アイコンリストブロック登録
 */
export function registerIconListBlock() {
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
				<List
					stroke={ COLORS.iconForeground }
					style={ { fill: 'none' } }
				/>
			),
			category: CATEGORY.common,
			attributes,
			transforms,
			edit,
			save,
			// WordPress 7.2以降はここで指定したテンプレートと挿入時の選択設定が使われる。7.2未満では無視される.
			template: TEMPLATE,
			templateInsertUpdatesSelection: true,
		},
	} );
}

registerIconListBlock();
