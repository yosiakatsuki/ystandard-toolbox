/**
 * WordPress
 */
import { _x } from '@wordpress/i18n';
/**
 * Akatsuki
 */
import { DestructiveButton } from '@aktk/block-components/components/buttons';
/**
 * Style
 */
import './_editor.scss';

interface ClearButtonProps {
	onClick: () => void;
}

export default function ClearButton( props: ClearButtonProps ) {
	const { onClick } = props;

	return (
		<div className="aktk-settings-clear-button">
			<DestructiveButton isSmall onClick={ onClick }>
				{ _x( '設定クリア', 'plugin-settings', 'ystandard-toolbox' ) }
			</DestructiveButton>
		</div>
	);
}
