/*
 * WordPress Dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * FAQアイテムの初期テンプレート
 */
export const TEMPLATE: [ string, Record< string, any > ][] = [
	[
		'core/paragraph',
		{ placeholder: __( 'Q&A項目…', 'ystandard-toolbox' ) },
	],
];
