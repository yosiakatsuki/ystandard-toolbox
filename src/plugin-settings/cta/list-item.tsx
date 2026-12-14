import classnames from 'classnames';
import { Draggable } from '@hello-pangea/dnd';
/**
 * WordPress Dependencies
 */
import { Icon, menu } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

/**
 * Aktk Dependencies
 */
import ToggleControl from '@aktk/block-components/wp-controls/toggle-control';

/**
 * Styles
 */
import './_list-item.scss';

/**
 * CTAアイテムのスキーマ定義
 * 各プロパティの型情報を定義
 */
export const schema = {
	id: { type: 'string' },
	label: { type: 'string' },
	enable: { type: 'boolean' },
	priority: { type: 'int' },
};

/**
 * CTAアイテムの型定義
 */
interface CTAItem {
	id: string;
	label: string;
	enable: boolean;
	priority: number;
}

/**
 * ListItemコンポーネントのプロパティ型定義
 */
interface ListItemProps {
	item: CTAItem;
	index: number;
	onChange: ( value: { enable: boolean }, index: number ) => void;
}

/**
 * 表示/非表示のラベルのクラス名を取得
 * @param isCurrent 現在の状態を表すラベルか
 */
const getStateClass = ( isCurrent: boolean ): string =>
	classnames( 'ystdtb-settings-cta__list-item-show-state', {
		'is-current': isCurrent,
	} );

/**
 * CTAリストアイテムコンポーネント
 * ドラッグ可能なCTAアイテムを表示し、有効/無効の切り替えが可能
 * @param root0
 * @param root0.item
 * @param root0.index
 * @param root0.onChange
 */
export default function ListItem( {
	item,
	index,
	onChange,
}: ListItemProps ): JSX.Element {
	const { id, label, enable } = item;

	/**
	 * 有効/無効切り替え時の処理
	 * ToggleControlの値変更を親コンポーネントに通知
	 * @param newValue
	 */
	const handleOnChangeEnable = ( newValue: boolean ) => {
		onChange( { enable: newValue }, index );
	};
	return (
		<Draggable draggableId={ id } index={ index }>
			{ /* @ts-ignore */ }
			{ ( provided ) => (
				<div
					className="ystdtb-settings-cta__list-item"
					ref={ provided.innerRef }
					{ ...provided.draggableProps }
					{ ...provided.dragHandleProps }
				>
					<div className="ystdtb-settings-cta__list-item-content">
						<Icon
							className={
								'ystdtb-settings-cta__list-item-handle'
							}
							icon={ menu }
						/>
						<div
							className={ 'ystdtb-settings-cta__list-item-name' }
						>
							{ label }
						</div>
						<div className="ystdtb-settings-cta__list-item-show">
							<div
								className={
									'ystdtb-settings-cta__list-item-show-toggle-label'
								}
							>
								<span className={ getStateClass( enable ) }>
									{ __( '表示', 'ystandard-toolbox' ) }
								</span>
								{ ' / ' }
								<span className={ getStateClass( ! enable ) }>
									{ __( '非表示', 'ystandard-toolbox' ) }
								</span>
							</div>
							<ToggleControl
								className={
									'ystdtb-settings-cta__list-item-show-toggle'
								}
								checked={ enable }
								onChange={ handleOnChangeEnable }
							/>
						</div>
					</div>
				</div>
			) }
		</Draggable>
	);
}
