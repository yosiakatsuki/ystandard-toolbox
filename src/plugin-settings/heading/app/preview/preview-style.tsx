import { kebabCase, isArray, isNumber } from 'lodash';

/**
 * Aktk dependencies.
 */
import {
	stripUndefined,
	isEmpty,
	isObject,
} from '@aktk/block-components/utils/object';
import { isResponsiveValue } from '@aktk/block-components/utils/responsive-value';
import { hex2rgb } from '@aktk/block-components/utils/color';
/**
 * Plugin dependencies.
 */
import { getHeadingOptions } from '@aktk/plugin-settings/heading/util/setting';
import type {
	CustomFontSize,
	HeadingPseudoElementsStyle,
	HeadingStyle,
} from '@aktk/plugin-settings/heading/types';
import { isSplit } from '@aktk/block-components/components/custom-border-select/utils';

const RESPONSIVE_KEYS = [ 'desktop', 'tablet', 'mobile' ];
const SPACING_KEYS = [ 'top', 'right', 'bottom', 'left' ];

function isEmptyStyleValue( value: unknown ) {
	return undefined === value || null === value || '' === value;
}

/**
 * Component.
 */
interface PreviewStyleProps {
	style?: HeadingStyle;
	before?: HeadingPseudoElementsStyle;
	after?: HeadingPseudoElementsStyle;
	selector?: string;
}

/**
 * スタイルのプレビュー用のstyle要素を生成.
 * @param props
 * @return
 */
export default function PreviewStyle( props: PreviewStyleProps ) {
	const css = getStyles( props );
	return <style dangerouslySetInnerHTML={ { __html: css } } />;
}

/**
 * スタイルの生成
 * @param props
 */
function getStyles( props: PreviewStyleProps ) {
	const styleProps = { ...props };
	const style = parseStyles( styleProps?.style as unknown as object );
	const before = parseStylesPseudoElements(
		styleProps?.before || {},
		'before'
	);
	const after = parseStylesPseudoElements( styleProps?.after || {}, 'after' );
	const selector =
		styleProps?.selector || 'ystdtb-setting-heading__preview-text';

	const styleCss = createCSS( style, selector );
	const beforeCss = createCSS( before, `${ selector }::before` );
	const afterCss = createCSS( after, `${ selector }::after` );

	return `${ styleCss }\n${ beforeCss }\n${ afterCss }`;
}

/**
 * スタイルの解析
 * @param styles
 * @param pseudoElement 疑似要素種別（'before' / 'after'）。CSS 変数のプレフィックスに使用.
 */
export function parseStyles(
	styles: object,
	pseudoElement: '' | 'before' | 'after' = ''
) {
	// 空の場合は空のオブジェクトを返す.
	if ( isEmpty( styles ) ) {
		return {};
	}

	let desktop: any[] = [];
	let tablet: any[] = [];
	let mobile: any[] = [];

	Object.keys( styles ).forEach( ( originalKey: string ) => {
		// @ts-ignore
		let value = styles[ originalKey ];
		if ( isEmptyStyleValue( value ) ) {
			return;
		}
		// responsiveXxx キーは元プロパティ名（xxx）として扱い、CSS プロパティ名を導出する.
		const key =
			originalKey.startsWith( 'responsive' ) && originalKey.length > 10
				? originalKey.charAt( 10 ).toLowerCase() +
					originalKey.slice( 11 )
				: originalKey;
		// キーをケバブケースに変換.
		const property = kebabCase( key );
		// フォントサイズの場合特殊処理.
		if ( isFontSize( property ) ) {
			value = parseFontSizeStyle( value );
		}
		if ( isEmptyStyleValue( value ) ) {
			return;
		}
		// font-styleの場合、ページのCSSで font-style: normal !importantが効いているので上書きする.
		if ( 'font-style' === property ) {
			value = `${ value } !important`;
		}
		// background-imageの場合、url()を追加.
		if ( 'background-image' === property ) {
			value = `url("${ value }")`;
		}
		// レスポンシブ値でない場合はデスクトップのみの値として扱う
		if ( ! isStrictResponsiveValue( value ) ) {
			value = { desktop: value };
		}
		// borderの場合.
		if ( isBorder( property ) ) {
			value = parseLongHandStyle( value, property, parseBorderProperty );
		}
		// spacingの場合.
		if ( isSpacing( property ) ) {
			value = parseLongHandStyle( value, property, parseSpacingProperty );
		}

		// 色関係のカスタムプロパティを desktop の先頭に差し込む.
		// PHP 側 Styles::parse_styles の挙動に合わせる.
		if ( 'backgroundColor' === key || 'color' === key ) {
			const desktopColor = value?.desktop;
			if (
				typeof desktopColor === 'string' &&
				desktopColor.includes( '#' )
			) {
				const varPrefix = `--ystdtb-custom-heading${
					pseudoElement ? `-${ pseudoElement }` : ''
				}`;
				const colorRgb = hex2rgb( desktopColor ).join( ',' );
				const type =
					'backgroundColor' === key ? 'background-color' : 'color';
				desktop = [
					`${ varPrefix }-${ type }: ${ desktopColor };`,
					`${ varPrefix }-${ type }-rgb: rgb(${ colorRgb });`,
					`${ varPrefix }-${ type }-rgba: rgba(${ colorRgb },var(${ varPrefix }-${ type }-rgba-opacity,1));`,
					...desktop,
				];
			}
		}

		// デスクトップの場合.
		if ( isArray( value.desktop ) ) {
			desktop = [ ...desktop, ...value.desktop ];
		} else if (
			! isObject( value.desktop ) ||
			! isEmpty( value.desktop )
		) {
			desktop = [ ...desktop, `${ property }: ${ value.desktop };` ];
		}
		// タブレットの場合.
		if ( value?.tablet ) {
			if ( isArray( value.tablet ) ) {
				tablet = [ ...tablet, ...value.tablet ];
			} else if (
				! isObject( value.desktop ) ||
				! isEmpty( value.desktop )
			) {
				tablet = [ ...tablet, `${ property }: ${ value.tablet };` ];
			}
		}
		// モバイルの場合.
		if ( value?.mobile ) {
			if ( isArray( value.mobile ) ) {
				mobile = [ ...mobile, ...value.mobile ];
			} else if (
				! isObject( value.desktop ) ||
				! isEmpty( value.desktop )
			) {
				mobile = [ ...mobile, `${ property }: ${ value.mobile };` ];
			}
		}
	} );

	return stripUndefined( {
		desktop,
		tablet,
		mobile,
	} );
}

export function parseStylesPseudoElements(
	styles: HeadingPseudoElementsStyle,
	pseudoElement: 'before' | 'after' = 'before'
) {
	if ( isEmpty( styles ) ) {
		return {};
	}
	// 有効化の確認.
	if ( ! styles?.enable ) {
		return {};
	}
	delete styles.enable;

	// アイコン設定の削除.
	if ( styles?.icon ) {
		delete styles.icon;
	}
	// contentの調整.
	if ( styles?.content ) {
		let styleContent = styles.content;
		// SVGアイコンの場合は content を空にして、mask-image として表示する.
		if ( styleContent.includes( '<svg' ) ) {
			// v1から引き継いだ設定に残っている可能性がある、不要なバックスラッシュを取り除く.
			styleContent = styleContent
				.replace( /\\(.)/g, '$1' )
				.replace( /'/g, '"' );
			styleContent = encodeURIComponent( styleContent );
			// アイコン使用時の調整.
			styles.content = '""';
			// 背景色を現在の文字色に設定.
			styles.backgroundColor = styles?.iconColor || 'currentColor';
			// マスク関連.
			const iconContent = `url('data:image/svg+xml;charset=UTF-8,${ styleContent }')`;
			styles[ '-webkit-mask-image' ] = iconContent;
			styles.maskImage = iconContent;
			styles.maskPosition = 'center';
			styles.maskRepeat = 'no-repeat';
			styles.maskSize = 'contain';

			// background関連の設定調整.
			delete styles.backgroundImage;
			styles.backgroundSize = 'contain';
			styles.backgroundRepeat = 'no-repeat';
			styles.backgroundPosition = 'center';
			// 位置調整.
			styles.verticalAlign = '-0.15em';
			// Display調整・サイズ調整
			styles.display = styles?.display || 'inline-flex';
			// アイコン描画時は fontSize に連動した正方形にするため width/height は 1em 固定（attributes 値は無視）.
			styles.width = '1em';
			styles.height = '1em';
			delete styles.responsiveWidth;
			delete styles.responsiveHeight;
			// 位置調整.
			styles.verticalAlign = '-0.125em';
			// 使わない値を削除.
			delete styles.color;
		} else {
			// 公開ページの出力と同じく、前後の引用符をそろえて全体を " で囲む.
			styleContent = styleContent
				.replace( /'/g, '"' )
				.replace( /^"+|"+$/g, '' );
			// 閉じの引用符がエスケープされて後ろのCSSが崩れないように、末尾に余ったバックスラッシュを取り除く.
			const lastBackslashes = styleContent.match( /\\+$/ )?.[ 0 ] ?? '';
			if ( lastBackslashes.length % 2 ) {
				styleContent = styleContent.slice( 0, -1 );
			}
			styles.content = `"${ styleContent }"`;
		}
		// 絶対に不要になる値を削除.
		delete styles.iconColor;
	}

	return parseStyles( styles, pseudoElement );
}

/**
 * フォントサイズの設定か判定.
 * @param property
 */
export function isFontSize( property: string ) {
	return 'font-size' === property;
}

/**
 * フォントサイズの解析.
 * @param value
 */
export function parseFontSizeStyle( value: CustomFontSize ) {
	if ( 'string' === typeof value ) {
		return value;
	}
	// テーマ設定をそのまま使っている場合はプレビュー用に値を返す.
	if ( value?.size ) {
		return isNumber( value.size ) ? `${ value.size }px` : value.size;
	}
	// テーマ設定を使っている場合はプレビュー用としてdesktopに値を設定する.
	if ( value?.fontSize?.size ) {
		let fontSize = value.fontSize.size;
		// 数値型の場合、単位を追加する
		if ( isNumber( fontSize ) ) {
			fontSize = `${ fontSize }px`;
		}

		value.desktop = fontSize;
	}
	return value;
}

/**
 * 枠線関連の設定か判定.
 * @param property
 */
export function isBorder( property: string ) {
	return 'border' === property;
}

/**
 * top,right,bottom,leftの設定を分解.
 * @param value
 * @param property
 * @param parser
 */
export function parseLongHandStyle(
	value: object,
	property: string,
	parser: ( style: object, name: string ) => string[]
) {
	// レスポンシブではない場合
	if ( ! isStrictResponsiveValue( value ) ) {
		value = { desktop: value };
	}
	// レスポンシブは未実装。desktopで処理される.
	const result = {};
	if ( value.hasOwnProperty( 'desktop' ) ) {
		// @ts-ignore
		result.desktop = parser( value?.desktop, property );
	}
	if ( value.hasOwnProperty( 'tablet' ) ) {
		// @ts-ignore
		result.tablet = parser( value?.tablet, property );
	}
	if ( value.hasOwnProperty( 'mobile' ) ) {
		// @ts-ignore
		result.mobile = parser( value?.mobile, property );
	}

	return result;
}

/**
 * Borderの分解.
 * @param value
 * @param name
 */
export function parseBorderProperty( value: object, name: string = 'border' ) {
	let result: string[] = [];

	if ( ! isObject( value ) ) {
		return [];
	}

	if ( isSplit( value ) ) {
		// Splitの場合.
		Object.keys( value ).forEach( ( position: string ) => {
			if ( RESPONSIVE_KEYS.includes( position ) ) {
				return;
			}
			// @ts-ignore
			const borderValue = value[ position ] || {};
			Object.keys( borderValue ).forEach( ( key: string ) => {
				const cssValue = borderValue[ key ];
				result = [
					...result,
					`${ name }-${ position }-${ key }: ${ cssValue };`,
				];
			} );
		} );
	} else {
		Object.keys( value ).forEach( ( key: string ) => {
			// @ts-ignore
			const cssValue = value[ key ];
			result = [ ...result, `${ name }-${ key }: ${ cssValue };` ];
		} );
	}

	return result;
}

/**
 * 余白関連の設定か判定.
 * @param property
 */
export function isSpacing( property: string ) {
	return 'padding' === property || 'margin' === property;
}

/**
 * レスポンシブ値だけで構成されているか判定.
 * @param value
 */
export function isStrictResponsiveValue( value: unknown ) {
	if ( ! isResponsiveValue( value ) ) {
		return false;
	}

	return Object.keys( value as object ).every( ( key ) =>
		RESPONSIVE_KEYS.includes( key )
	);
}

/**
 * 余白設定の分解.
 * @param value
 * @param name
 */
export function parseSpacingProperty( value: object, name: string ) {
	let result: string[] = [];

	if ( ! isObject( value ) ) {
		return [];
	}

	Object.keys( value ).forEach( ( key: string ) => {
		if ( ! SPACING_KEYS.includes( key ) ) {
			return;
		}
		// @ts-ignore
		const cssValue = value[ key ];
		if ( isEmptyStyleValue( cssValue ) ) {
			return;
		}
		result = [ ...result, `${ name }-${ key }: ${ cssValue };` ];
	} );
	return result;
}

/**
 * CSSの生成
 * @param styles
 * @param styles.desktop
 * @param selector
 * @param styles.tablet
 * @param styles.mobile
 */
export function createCSS(
	styles: { desktop: any[]; tablet: any[]; mobile: any[] },
	selector = 'ystdtb-setting-heading__preview-text'
) {
	let result = '';
	if ( styles?.desktop ) {
		result += `#${ selector } {\n${ styles.desktop.join( '\n' ) }\n}`;
	}
	if ( styles?.tablet ) {
		const tabletCSS = styles.tablet.join( '\n' );
		if ( tabletCSS ) {
			result += `\n${ addTabletMediaQuery(
				`#${ selector } {\n${ tabletCSS }\n}`
			) }`;
		}
	}
	if ( styles?.mobile ) {
		const mobileCSS = styles.mobile.join( '\n' );
		if ( mobileCSS ) {
			result += `\n${ addMobileMediaQuery(
				`#${ selector } {\n${ mobileCSS }\n}`
			) }`;
		}
	}

	return result;
}

export function getBreakpoints( type: 'mobile' | 'tablet' | 'desktop' ) {
	const settings = getHeadingOptions();
	const breakpoints = settings?.breakpoints || {};

	return breakpoints[ type ];
}

export function getBreakpointUnit(): string {
	const settings = getHeadingOptions();
	return settings?.breakpointUnit || 'rem';
}

export function addMobileMediaQuery( style: string ) {
	const mobile = getBreakpoints( 'mobile' );
	return addMediaQuery( style, '', mobile );
}

export function addTabletMediaQuery( style: string ) {
	const mobile = getBreakpoints( 'mobile' );
	const tablet = getBreakpoints( 'tablet' );
	return addMediaQuery( style, mobile, tablet );
}

export function addMediaQuery(
	style: string,
	min?: number | string,
	max?: number | string
) {
	// max側の計算が簡易的。実際にPHPで出力されるものと少し違うが、管理画面側だけの話なのでそういう仕様とする。
	const unit = getBreakpointUnit();
	if ( min && max ) {
		return `@media (min-width: ${ min }${ unit }) and (max-width: ${ max }${ unit }) { ${ style } }`;
	} else if ( min ) {
		return `@media (min-width: ${ min }${ unit }) { ${ style } }`;
	} else if ( max ) {
		return `@media (max-width: ${ max }${ unit }) { ${ style } }`;
	}
	return style;
}
