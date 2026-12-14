import { Book } from 'react-feather';
/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

interface ManualLinkProps {
	url: string;
	text?: string;
	target?: string;
}

export function ManualLink( props: ManualLinkProps ) {
	const {
		url,
		text = __( 'マニュアルを見る', 'aktk-components' ),
		target = '_blank',
	} = props;

	return (
		<a
			className={ 'aktk-component__manual-link' }
			href={ url }
			target={ target }
		>
			<Book size={ 12 } />
			<span>{ text }</span>
		</a>
	);
}
