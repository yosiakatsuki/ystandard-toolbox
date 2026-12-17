import { useContext } from '@wordpress/element';
/**
 * Component.
 */
import { HeadingContext } from '../index';
import PreviewStyle from '@aktk/plugin-settings/heading/app/preview/preview-style';

/**
 * CSS
 */
import './style-editor.scss';

const PREVIEW_ELEMENT_ID = 'ystdtb-setting-heading__preview-text';

export default function Preview() {
	// @ts-ignore
	const { previewText, headingOption } = useContext( HeadingContext );
	// eslint-disable-next-line no-console
	console.log( {
		Preview: {
			PreviewStyle: headingOption?.style,
			PreviewBefore: headingOption?.before,
			PreviewAfter: headingOption?.after,
		},
	} );
	return (
		<div>
			<PreviewStyle
				style={ { ...headingOption?.style } }
				before={ { ...headingOption?.before } }
				after={ { ...headingOption?.after } }
			/>
			<div className={ 'ystdtb-heading-preview__inner' }>
				<div id={ PREVIEW_ELEMENT_ID } className={ PREVIEW_ELEMENT_ID }>
					{ previewText }
				</div>
			</div>
		</div>
	);
}
