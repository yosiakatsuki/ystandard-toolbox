// @ts-expect-error
import { LineHeightControl as WPLineHeightControl } from '@wordpress/block-editor';

interface LineHeightControlProps {
	value: string | undefined;
	onChange: ( value: string ) => void;
}
export default function LineHeightControl( props: LineHeightControlProps ) {
	const { value, onChange } = props;
	return (
		<div className="aktk-component__line-height-control">
			<WPLineHeightControl
				value={ value }
				onChange={ onChange }
				__nextHasNoMarginBottom={ true }
				__next40pxDefaultSize
			/>
		</div>
	);
}
