/**
 * External dependencies.
 */
import { describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';

/**
 * WordPress dependencies.
 */
import { render, screen } from '@testing-library/react';

/**
 * Block dependencies.
 */
import type { FaqEditProps } from '../../../../types';
import { ResponsiveTypography } from '..';

vi.mock( '@aktk/block-components/wp-controls/tools-panel', () => ( {
	ToolsPanel: ( {
		children,
		icon,
		label,
	}: {
		children: ReactNode;
		icon?: ReactNode;
		label: string;
	} ) => (
		<div data-panel-label={ label }>
			{ icon }
			{ children }
		</div>
	),
	ToolsPanelItem: ( { children }: { children: ReactNode } ) => (
		<section>{ children }</section>
	),
} ) );

vi.mock(
	'@aktk/block-components/components/responsive-font-size-control',
	() => ( {
		ResponsiveFontSizeControl: () => <div />,
	} )
);

vi.mock( '@aktk/components/ystandard-icon', () => ( {
	PanelIcon: () => <span data-testid="ys-panel-icon" />,
} ) );

const createProps = (): FaqEditProps => ( {
	attributes: {
		isAccordion: false,
	},
	setAttributes: vi.fn(),
	clientId: 'test-client-id',
	updateChildAttributes: vi.fn(),
} );

describe( 'ResponsiveTypography', () => {
	it( 'パネル見出しにysアイコンを表示する', () => {
		render( <ResponsiveTypography { ...createProps() } /> );

		expect(
			document.querySelector(
				'[data-panel-label="レスポンシブ文字設定"]'
			)
		).not.toBeNull();
		expect( screen.getByTestId( 'ys-panel-icon' ) ).toBeInTheDocument();
	} );
} );
