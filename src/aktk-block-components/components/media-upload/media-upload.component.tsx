/* External Dependencies */
import classnames from 'classnames';

/* WordPress Dependencies */
import { Button } from '@wordpress/components';

/* Component Dependencies */
import {
	type MediaObject,
	type MediaTypes,
	MediaUploadControl,
	type MediaUploadRenderProps,
} from './media-upload.control';

export interface MediaUploadProps {
	media: MediaObject | string | undefined;
	mediaTypes?: MediaTypes[];
	onSelect: ( newValue: MediaObject | undefined ) => void;
	onClear: () => void;
	useMediaUtils?: boolean;
	selectLabel?: string;
	clearLabel?: string;
	previewClassName?: string;
}

export default function MediaUpload( props: MediaUploadProps ) {
	const { media, mediaTypes, onSelect, onClear, useMediaUtils } = props;

	// メディア指定が文字列の場合はオブジェクトに変換
	const _media = typeof media === 'string' ? { url: media } : media;

	return (
		<MediaUploadControl
			value={ _media?.id || 0 }
			mediaTypes={ mediaTypes }
			onSelect={ onSelect }
			useMediaUtils={ useMediaUtils }
			render={ ( { obj } ) => (
				<MediaUploadRender
					obj={ obj }
					media={ _media }
					onClear={ onClear }
					selectLabel={ props.selectLabel }
					clearLabel={ props.clearLabel }
					previewClassName={ props.previewClassName }
				/>
			) }
		/>
	);
}

interface MediaUploadRenderComponentProps {
	onClear: () => void;
	selectLabel?: string;
	clearLabel?: string;
	previewClassName?: string;
}

const DEFAULT_SELECT_LABEL = '画像を選択';
const DEFAULT_CLEAR_LABEL = '画像をクリア';

function MediaUploadRender(
	props: MediaUploadRenderProps & MediaUploadRenderComponentProps
) {
	const { obj, media, onClear, selectLabel, clearLabel } = props;
	// Propsの展開.
	const open = obj.open;
	const type = media?.type || 'image';
	const id = media?.id || 0;
	const url = media?.url || '';
	const alt = media?.alt || '';

	// 画像が設定されていない場合
	if ( ! id && ! url ) {
		return (
			<Button
				className={ 'aktk-component__media-upload__select' }
				variant="secondary"
				onClick={ open }
			>
				{ selectLabel || DEFAULT_SELECT_LABEL }
			</Button>
		);
	}

	// 画像が設定されている場合.
	return (
		<div className={ 'aktk-component__media-upload' }>
			<Button
				onClick={ open }
				className={ 'aktk-component__media-upload__replace' }
			>
				<MediaPreview
					type={ type }
					url={ url }
					alt={ alt }
					className={ props.previewClassName }
				/>
			</Button>
			<div className={ 'aktk-component__media-upload__actions' }>
				<Button
					onClick={ onClear }
					className={ 'aktk-component__media-upload__clear' }
					isDestructive
				>
					{ clearLabel || DEFAULT_CLEAR_LABEL }
				</Button>
			</div>
		</div>
	);
}

function MediaPreview( props: MediaObject & { className?: string } ) {
	const { type, url, alt, className } = props;
	return (
		<div
			className={ classnames( 'aktk-media-upload__preview', className ) }
		>
			{ type === 'image' && (
				<img
					className={ 'aktk-component__media-upload__media' }
					src={ url }
					alt={ alt }
				/>
			) }
			{ type === 'video' && (
				<video
					className={ 'aktk-component__media-upload__media' }
					muted
					controls={ true }
					src={ url }
				/>
			) }
		</div>
	);
}
