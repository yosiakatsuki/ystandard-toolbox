/**
 * WordPress Dependencies
 */
import { SnackbarList } from '@wordpress/components';
import { dispatch, useDispatch, useSelect } from '@wordpress/data';
import { caution, Icon } from '@wordpress/icons';
import { store as noticesStore } from '@wordpress/notices';

// 他の画面の通知と混ざらないよう、専用の領域で管理する.
const CONTEXT = 'aktk-components/toast-message';
const ERROR_NOTICE_ID = 'aktk-components-toast-message-error';

/**
 * トーストメッセージコンテナ
 */
export const ToastContainer = () => {
	const notices = useSelect(
		( select ) => select( noticesStore ).getNotices( CONTEXT ),
		[]
	);
	const { removeNotice } = useDispatch( noticesStore );

	return (
		<SnackbarList
			className="aktk-component__toast-message"
			notices={ notices.map( ( notice ) => ( {
				...notice,
				icon:
					'success' === notice.status ? undefined : (
						<Icon icon={ caution } />
					),
			} ) ) }
			onRemove={ ( id ) => removeNotice( id, CONTEXT ) }
		/>
	);
};

/**
 * 成功メッセージを表示する。前回の失敗メッセージが残っていれば消す。
 *
 * @param message 表示するメッセージ。
 */
export const notifySuccess = ( message: string | undefined = undefined ) => {
	const { createSuccessNotice, removeNotice } = dispatch( noticesStore );
	removeNotice( ERROR_NOTICE_ID, CONTEXT );
	createSuccessNotice( message ?? '更新しました。', {
		context: CONTEXT,
		type: 'snackbar',
	} );
};

/**
 * 警告メッセージを表示する。
 *
 * @param message 表示するメッセージ。
 */
export const notifyWarning = ( message: string | undefined = undefined ) => {
	dispatch( noticesStore ).createWarningNotice(
		message ?? '問題が発生しました。',
		{ context: CONTEXT, type: 'snackbar' }
	);
};

/**
 * 失敗メッセージを表示する。見逃さないよう、閉じるまで残す。
 *
 * @param message 表示するメッセージ。
 */
export const notifyError = ( message: string | undefined = undefined ) => {
	dispatch( noticesStore ).createErrorNotice(
		message ?? '問題が発生しました。',
		{
			id: ERROR_NOTICE_ID,
			context: CONTEXT,
			type: 'snackbar',
			explicitDismiss: true,
		}
	);
};
