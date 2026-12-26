/* WordPress Dependencies */
import { __ } from '@wordpress/i18n';
import { applyFilters } from '@wordpress/hooks';

/* Block Dependencies */
import type { ListTypeOption, PostsBlockAttributes } from './types';

/**
 * 標準のデザインの選択肢を取得する。
 *
 * フック側の変更が標準の選択肢に影響しないよう、呼び出しごとに新しい配列を作る。
 *
 * @return 標準のデザインの選択肢。
 */
function getDefaultListTypes(): ListTypeOption[] {
	return [
		{ name: __( 'カード', 'ystandard-toolbox' ), key: 'card' },
		{ name: __( 'リスト', 'ystandard-toolbox' ), key: 'list' },
		{ name: __( 'シンプル', 'ystandard-toolbox' ), key: 'simple' },
	];
}

/**
 * デザインの選択肢を取得する。
 *
 * @return フック適用後のデザインの選択肢。
 */
export function getListTypes(): ListTypeOption[] {
	const filteredListTypes = applyFilters(
		'yStandardToolbox.blocks.posts.listTypes',
		getDefaultListTypes()
	);

	// 不正なフック戻り値で標準の選択肢が消えないようにする。
	if ( ! Array.isArray( filteredListTypes ) ) {
		return getDefaultListTypes();
	}

	// 不正な項目で設定欄がエラーにならないようにする。
	return filteredListTypes.filter(
		( listType ): listType is ListTypeOption =>
			typeof listType?.name === 'string' &&
			typeof listType?.key === 'string'
	);
}

/**
 * 全デバイスでシンプルデザインかどうかを判定.
 *
 * @param attributes ブロック属性.
 */
export function isAllSimpleDesign( attributes: PostsBlockAttributes ): boolean {
	const { listType, listTypeMobile } = attributes;
	return (
		'simple' === listType &&
		( ! listTypeMobile || 'simple' === listTypeMobile )
	);
}

/**
 * いずれかのデバイスでシンプルデザインかどうかを判定.
 *
 * @param attributes ブロック属性.
 */
export function isAnySimpleDesign( attributes: PostsBlockAttributes ): boolean {
	const { listType, listTypeMobile } = attributes;
	return 'simple' === listType || 'simple' === listTypeMobile;
}
