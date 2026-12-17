/**
 * WordPress dependencies.
 */
import { useContext, useEffect, useState, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Aktk dependencies
 */
import {
	CustomSelectControl,
	CustomSelectControlOption,
} from '@aktk/block-components/components/custom-select-control';
import { PrimaryButton } from '@aktk/block-components/components/buttons';
import { NoticeSecondaryText } from '@aktk/block-components/components/notice';

/**
 * Plugin Component.
 */
import { HeadingContext } from '../index';
import { updateHeadingLevel } from '@aktk/plugin-settings/heading/app/api';
import { getStyleSelectOptions } from '@aktk/plugin-settings/heading/util/setting';
import { getAdminConfig } from '@aktk/plugin-settings/utils/config';

export function LevelEditContainer() {
	// @ts-ignore
	const { levelList, levelKeys, headingStyles, setIsEdit } =
		useContext( HeadingContext );

	const [ editLevelList, setEditLevelList ] = useState( levelList );

	// レベルリストの更新.
	useEffect( () => {
		setEditLevelList( levelList );
	}, [ levelList ] );

	// セレクトボックスの選択肢.
	const selectOptions = useMemo( () => {
		return getStyleSelectOptions( headingStyles );
	}, [ headingStyles ] );

	// レベルリストの変更処理.
	const handleOnChange = ( level: string, value: string ) => {
		const newLevelList = { ...editLevelList };
		// @ts-ignore
		newLevelList[ level ] = value;
		setEditLevelList( newLevelList );
		setIsEdit( true );
	};

	// 更新成功時の処理.
	const onUpdateSuccess = () => {
		setIsEdit( false );
	};

	// 保存処理.
	const handleOnSave = async () => {
		if ( ! editLevelList ) {
			return;
		}
		await updateHeadingLevel( {
			levelList: editLevelList,
			onSuccess: onUpdateSuccess,
		} );
	};

	return (
		<div className={ 'ystdtb-heading-editor' }>
			<h2 className={ 'ystdtb-heading-editor__title' }>
				{ __( '見出しレベル割り当て', 'ystandard-toolbox' ) }
			</h2>
			{ ! getAdminConfig( 'isYStandard' ) && (
				<NoticeSecondaryText>
					{ __(
						'yStandard以外のテーマではテーマの作りによっては割り当て設定が反映されない場合があります。反映されない場合はブロックスタイルとして使用してください',
						'ystandard-toolbox'
					) }
				</NoticeSecondaryText>
			) }
			<table className="ystdtb-heading-level__table">
				<tbody>
					{ Object.keys( levelKeys ).map( ( key ) => {
						// @ts-ignore
						const label = levelKeys[ key ];
						// @ts-ignore
						const value = editLevelList[ key ];
						return (
							<tr
								key={ key }
								className="ystdtb-heading-level__row"
							>
								<th>
									<span className="ystdtb-heading-level__label">
										{ label }
									</span>
								</th>
								<td className="ystdtb-heading-level__select">
									<LevelSelect
										value={ value }
										level={ key }
										options={ selectOptions }
										onChange={ handleOnChange }
									/>
								</td>
							</tr>
						);
					} ) }
				</tbody>
			</table>
			<div className="ystdtb-heading-level__actions">
				<PrimaryButton icon={ 'cloud-upload' } onClick={ handleOnSave }>
					{ __( '割り当て設定を更新', 'ystandard-toolbox' ) }
				</PrimaryButton>
			</div>
		</div>
	);
}

type LevelSelectProps = {
	value: string;
	level: string;
	options: CustomSelectControlOption[];
	onChange: ( level: string, value: string ) => void;
};

function LevelSelect( props: LevelSelectProps ) {
	const { value, level, options, onChange } = props;

	const handleOnChange = ( selectedValue: string ) => {
		onChange( level, selectedValue );
	};

	return (
		<CustomSelectControl
			value={ value }
			options={ options }
			onChange={ handleOnChange }
			emptyLabel={ __( '-- 割り当てなし --', 'ystandard-toolbox' ) }
		/>
	);
}
