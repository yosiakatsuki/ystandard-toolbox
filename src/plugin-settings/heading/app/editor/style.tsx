/**
 * WordPress
 */
import { useContext, useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
/**
 * Component.
 */
import { HeadingContext } from '../index';
import { StylePanel } from './panel';
import UpdateHeadingOption from '../update';
import Preview from '@aktk/plugin-settings/heading/app/preview';
import {
	AfterPanel,
	BeforePanel,
} from '@aktk/plugin-settings/heading/app/editor/panel/pseudo-elements';
import LevelSelect from '@aktk/plugin-settings/heading/app/style-select';

/**
 * スタイル切り替え中に表示する読み込みアイコン
 */
function LoadingSpinner() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={ 36 }
			height={ 36 }
			viewBox="0 0 24 24"
			fill="none"
			className={ 'animate-spin' }
		>
			<path
				opacity="0.2"
				fillRule="evenodd"
				clipRule="evenodd"
				d="M12 19C15.866 19 19 15.866 19 12C19 8.13401 15.866 5 12 5C8.13401 5 5 8.13401 5 12C5 15.866 8.13401 19 12 19ZM12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
				fill="currentColor"
			/>
			<path
				d="M2 12C2 6.47715 6.47715 2 12 2V5C8.13401 5 5 8.13401 5 12H2Z"
				fill="currentColor"
			/>
		</svg>
	);
}

export function StyleEditContainer() {
	// @ts-ignore
	const { selectedStyle, showEditor, setShowEditor } =
		useContext( HeadingContext );
	const [ isLoading, setIsLoading ] = useState( false );

	// エディター表示の更新
	useEffect( () => {
		setShowEditor( false );
		setIsLoading( true );
		setTimeout( () => {
			setShowEditor( !! selectedStyle );
			setIsLoading( false );
		}, 300 );
	}, [ selectedStyle ] );

	return (
		<>
			<div
				className={
					'aktk-responsive-select-tab-for-setting-page relative mt-5 min-h-[300px] border border-solid border-aktk-border-gray px-4 py-8'
				}
			>
				<h2 className={ 'mb-3 mt-0 font-bold text-aktk-text-gray' }>
					{ __( 'スタイル編集', 'ystandard-toolbox' ) }
				</h2>
				<LevelSelect />
				<>
					{ selectedStyle ? (
						<div className={ 'mt-4' }>
							{ isLoading && (
								<div
									className={
										'absolute inset-0 z-10 flex items-center justify-center bg-white/90'
									}
								>
									<LoadingSpinner />
								</div>
							) }
							{ showEditor && (
								<div
									className={
										'grid grid-cols-1 gap-5 md:grid-cols-2'
									}
								>
									<div className={ 'relative w-full' }>
										<StylePanel />
										<BeforePanel />
										<AfterPanel />
										<UpdateHeadingOption />
									</div>
									<div
										className={
											'relative w-full md:border-0 md:border-l md:border-solid md:border-l-gray-200 md:pl-5'
										}
									>
										<div
											className={
												'sticky top-14 w-full pb-5'
											}
										>
											<div
												className={
													'mb-3 font-bold text-aktk-text-gray'
												}
											>
												プレビュー
											</div>
											<Preview />
										</div>
									</div>
								</div>
							) }
						</div>
					) : (
						<p className={ 'text-xs text-aktk-text-gray' }>
							{ __(
								'スタイルを選択してください。',
								'ystandard-toolbox'
							) }
						</p>
					) }
				</>
			</div>
		</>
	);
}
