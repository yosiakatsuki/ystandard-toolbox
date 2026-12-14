/**
 * WordPress dependencies.
 */
import { Popover } from '@wordpress/components';
import { useMemo, useCallback, useState, useRef } from '@wordpress/element';
import { Icon, closeSmall } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

/**
 * Aktk dependencies.
 */
import TextControl from '@aktk/block-components/wp-controls/text-control';
import Button from '@aktk/block-components/wp-controls/button';
import { SvgIcon } from '@aktk/block-components/components/svg-icon';
import { getFilteredIcons } from '@aktk/block-components/utils/icon';



// @ts-ignore
export interface IconSelectProps {
	icon: string;
	label?: string;
	onChange: ( value: string | undefined ) => void;
	disable?: boolean;
}

export function IconSelect( props: IconSelectProps ) {
	const { icon, label, onChange, disable = false } = props;
	const [ filter, setFilter ] = useState( '' );
	const [ isOpen, setIsOpen ] = useState( false );
	const [ popoverAnchor, setPopoverAnchor ] = useState();
	const filterRef = useRef( null );

	// @ts-ignore
	return (
		<div className={ 'aktk-component__icon-select' }>
			<>
				{ label && <div>{ label }</div> }

				<div
					className={ 'aktk-component__icon-select__control' }
					// @ts-expect-error
					ref={ setPopoverAnchor }
				>
					<div className="aktk-component__icon-preview">
						<PreviewIcon icon={ icon } />
					</div>
					<Button
						variant={ 'secondary' }
						className="aktk-component__icon-select__open"
						onClick={ () => {
							if ( isOpen ) {
								return;
							}
							setIsOpen( true );
							setTimeout( () => {
								// @ts-ignore
								filterRef.current?.focus();
							}, 100 );
						} }
						disabled={ disable }
					>
						{ __( 'アイコン選択', 'ystandard-toolbox' ) }
					</Button>
					<Button
						variant={ 'secondary' }
						onClick={ () => {
							onChange( undefined );
						} }
						size={ 'small' }
						disabled={ disable }
						isDestructive
					>
						{ __( 'クリア', 'ystandard-toolbox' ) }
					</Button>
				</div>
				{ isOpen && (
					<Popover
						anchor={ popoverAnchor }
						position={ 'top right' }
						className={ 'aktk-component__icon-select__popover' }
						onClose={ () => {
							setTimeout( () => {
								setIsOpen( false );
							}, 150 );
						} }
					>
						<div className="aktk-component__icon-select__head">
							<div className="aktk-component__icon-select__title-row">
								<h3 className="aktk-component__icon-select__title">
									{ __(
										'アイコン選択',
										'ystandard-toolbox'
									) }
								</h3>
								<Button
									className="aktk-component__icon-select__close"
									onClick={ () => {
										setIsOpen( false );
									} }
									size={ 'small' }
								>
									<Icon icon={ closeSmall } />
								</Button>
							</div>
							<TextControl
								// @ts-ignore
								ref={ filterRef }
								value={ filter }
								onChange={ setFilter }
								placeholder={ __(
									'絞り込み…',
									'ystandard-toolbox'
								) }
							/>
						</div>
						<div className="aktk-component__icon-select__body">
							<div className="aktk-component__icon-select__body-inner">
								<IconButtons
									icon={ icon }
									onChange={ onChange }
									filter={ filter }
								/>
							</div>
						</div>
					</Popover>
				) }
			</>
		</div>
	);
}

function PreviewIcon( { icon }: { icon: string } ) {
	return (
		<SvgIcon
			name={ icon }
			fallback={
				<div className={ 'aktk-component__icon-preview__fallback' }>
					...
				</div>
			}
		/>
	);
}

interface IconButtonsProps {
	icon: string;
	onChange: ( value: string ) => void;
	filter?: string;
}

function IconButtons( props: IconButtonsProps ) {
	const { icon, onChange, filter = '' } = props;
	const icons = useMemo( () => {
		return getFilteredIcons( filter );
	}, [ filter ] );
	const handleOnChange = useCallback(
		( value: string ) => {
			const _value = value === icon ? '' : value;
			onChange( _value );
		},
		[ onChange, icon ]
	);

	const Content = useMemo( () => {
		return (
			<div className="aktk-component__icon-select__icon-list">
				{ icons.map( ( item ) => {
					const variant =
						icon === item.name ? 'primary' : 'secondary';
					return (
						<Button
							key={ item.name }
							variant={ variant }
							onClick={ () => handleOnChange( item.name ) }
							className={
								'aktk-component__icon-select__icon-button'
							}
						>
							<PreviewIcon icon={ item.name } />
						</Button>
					);
				} ) }
			</div>
		);
	}, [ icon, filter ] );

	return <>{ Content }</>;
}
