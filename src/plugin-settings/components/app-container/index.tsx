/**
 * WordPress.
 */
import { Spinner } from '@wordpress/components';
/**
 * Plugin.
 */
import ManualLink from '@aktk/components/manual-link';
/**
 * Component.
 */
import './_edit.scss';

export interface AppContainerProps {
	title: string;
	children: React.ReactNode;
	manual?: string;
	loading?: boolean;
}

export default function AppContainer( props: AppContainerProps ) {
	const { title, children, manual, loading = false } = props;
	const loadingPanelStyle = {
		height: '100%',
	};
	return (
		<div className="ystdtb-app-container">
			<div className="ystdtb-app-container__header">
				<div className="ystdtb-app-container__title">
					<h1 className="ystdtb-app-container__heading">
						<span className="ystdtb-app-container__heading-text">
							{ title }
						</span>
					</h1>
					<div className="">
						{ manual && <ManualLink path={ manual } /> }
						<div className="ystdtb-app-container__brand">
							yStandard Toolbox
						</div>
					</div>
				</div>
			</div>
			<div className={ 'ystdtb-app-container__content' }>
				{ children }
			</div>
			{ loading && (
				<div
					className={ 'ystdtb-app-container__loading' }
					style={ loadingPanelStyle }
				>
					<div
						className={ 'ystdtb-app-container__loading-overlay' }
					/>
					<div className={ 'ystdtb-app-container__loading-icon' }>
						{ /* @ts-ignore */ }
						<Spinner
							className={ 'ystdtb-app-container__spinner' }
						/>
					</div>
				</div>
			) }
		</div>
	);
}
