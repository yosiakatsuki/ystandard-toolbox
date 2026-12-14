import classNames from 'classnames';

interface NoticeProps {
	children?: React.ReactNode;
	className?: string;
	style?: React.CSSProperties;
}

export function Notice( props: NoticeProps ) {
	const baseClassName = 'aktk-notice';

	const { children, className, style } = props;
	const noticeClass = classNames( baseClassName, className );
	const noticeStyle = {
		...style,
	};

	return (
		<>
			<div className={ noticeClass } style={ noticeStyle }>
				{ children }
			</div>
		</>
	);
}

export function NoticeText( props: NoticeProps ) {
	const baseClassName = 'aktk-notice--text';

	const { children, className, style } = props;
	const noticeClass = classNames( baseClassName, className );
	const noticeStyle = {
		...style,
	};

	return (
		<>
			<div className={ noticeClass } style={ noticeStyle }>
				{ children }
			</div>
		</>
	);
}

export function NoticeInfo( props: NoticeProps ) {
	const { className, ...otherProps } = props;
	return (
		<Notice
			{ ...otherProps }
			className={ classNames(
				'aktk-component__notice--info',
				className
			) }
		/>
	);
}

export function NoticeWarning( props: NoticeProps ) {
	const { className, ...otherProps } = props;
	return (
		<Notice
			{ ...otherProps }
			className={ classNames(
				'aktk-component__notice--warning',
				className
			) }
		/>
	);
}

export function NoticeWarningText( props: NoticeProps ) {
	const { className, ...otherProps } = props;
	return (
		<NoticeText
			{ ...otherProps }
			className={ classNames(
				'aktk-component__notice--warning-text',
				className
			) }
		/>
	);
}

export function NoticeSecondary( props: NoticeProps ) {
	const { className, ...otherProps } = props;
	return (
		<Notice
			{ ...otherProps }
			className={ classNames(
				'aktk-component__notice--secondary',
				className
			) }
		/>
	);
}

export function NoticeSecondaryText( props: NoticeProps ) {
	const { className, ...otherProps } = props;
	return (
		<NoticeText
			{ ...otherProps }
			className={ classNames(
				'aktk-component__notice--secondary-text',
				className
			) }
		/>
	);
}
