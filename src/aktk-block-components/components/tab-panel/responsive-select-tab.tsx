import classnames from 'classnames/dedupe';
/**
 * WordPress dependencies
 */
import { TabPanel } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import { TAB_CLASS } from './const';


interface ResponsiveSelectTabProps {
	initialTabName?: 'default' | 'responsive' | undefined;
	isResponsive?: boolean;
	defaultTabContent: React.ReactNode;
	responsiveTabContent: React.ReactNode;
}

const TABS = [
	{
		name: 'default',
		title: __( '標準', 'ystandard-toolbox' ),
		className: TAB_CLASS,
	},
	{
		name: 'responsive',
		title: __( 'デバイス別', 'ystandard-toolbox' ),
		className: TAB_CLASS,
	},
];

export function ResponsiveSelectTab( props: ResponsiveSelectTabProps ) {
	const {
		initialTabName = undefined,
		defaultTabContent,
		responsiveTabContent,
		isResponsive = false,
	} = props;

	const _initialTabName =
		initialTabName ?? isResponsive ? 'responsive' : 'default';

	const tabClasses = classnames( 'aktk-responsive-select-tab' );

	return (
		<TabPanel
			tabs={ TABS }
			initialTabName={ _initialTabName }
			className={ tabClasses }
		>
			{ ( tab ) => {
				return (
					<div
						className={
							'aktk-component__responsive-select-tab__content'
						}
					>
						{ tab.name === 'responsive'
							? responsiveTabContent
							: defaultTabContent }
					</div>
				);
			} }
		</TabPanel>
	);
}

interface ResponsiveControlGridProps {
	children: React.ReactNode;
	customClassName?: object;
}

export function ResponsiveControlGrid( props: ResponsiveControlGridProps ) {
	const { children, customClassName = {} } = props;
	const wrapClass = classnames(
		'aktk-component__responsive-control-grid is-horizontal',
		{
			...customClassName,
		}
	);
	return <div className={ wrapClass }>{ children }</div>;
}
