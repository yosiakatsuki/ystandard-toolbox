<?php

class Settings_Heading_Design_Pseudo_Elements_Style_Test extends WP_UnitTestCase {

	function test_parse_styles_pseudo_elements_icon() {
		$input    = [
			'enable'   => true,
			'content'  => '<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M100 50C100 77.6142 77.6142 100 50 100C22.3858 100 0 77.6142 0 50C0 22.3858 22.3858 0 50 0C77.6142 0 100 22.3858 100 50Z" fill="#D9D9D9"/></svg>',
			'icon'     => 'circle',
			'fontSize' => [
				'desktop' => '16px',
			],
		];
		$encode_svg = rawurlencode('<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M100 50C100 77.6142 77.6142 100 50 100C22.3858 100 0 77.6142 0 50C0 22.3858 22.3858 0 50 0C77.6142 0 100 22.3858 100 50Z" fill="#D9D9D9"/></svg>');
		$expected = [
			'desktop' => [
				'content'             => '""',
				'font-size'           => '16px',
				'background-color'    => 'currentColor',
				'-webkit-mask-image'  => "url('data:image/svg+xml;charset=UTF-8,{$encode_svg}')",
				'mask-image'          => "url('data:image/svg+xml;charset=UTF-8,{$encode_svg}')",
				'mask-size'           => 'contain',
				'mask-repeat'         => 'no-repeat',
				'mask-position'       => 'center',
				'background-size'     => 'contain',
				'background-repeat'   => 'no-repeat',
				'background-position' => 'center',
				'vertical-align'      => '-0.125em',
				'display'             => 'inline-flex',
				'width'               => '1em',
				'height'              => '1em',
			],
		];
		$this->assertEquals( $expected, \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'before' ) );
	}

	function test_parse_styles_pseudo_elements_content() {
		$input    = [
			'enable'   => true,
			'content'  => '""',
			'fontSize' => [
				'desktop' => '16px',
			],
		];
		$expected = [
			'desktop' => [
				'content'   => '""',
				'font-size' => '16px',
			],
		];
		$this->assertEquals( $expected, \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'before' ) );

		$input    = [
			'enable'   => true,
			'content'  => '新着',
			'fontSize' => [
				'desktop' => '16px',
			],
		];
		$expected = [
			'desktop' => [
				'content'   => '"新着"',
				'font-size' => '16px',
			],
		];
		$this->assertEquals( $expected, \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'before' ) );

		$input    = [
			'enable'   => true,
			'content'  => '"新着2"',
			'fontSize' => [
				'desktop' => '16px',
			],
		];
		$expected = [
			'desktop' => [
				'content'   => '"新着2"',
				'font-size' => '16px',
			],
		];
		$this->assertEquals( $expected, \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'before' ) );
	}

	function test_parse_styles_pseudo_elements_color() {
		$input    = [
			'enable'          => true,
			'color'           => '#222222',
			'backgroundColor' => '#ffffff',
		];
		$expected = [
			'desktop' => [
				'content'                                     => '""',
				'color'                                       => '#222222',
				'--ystdtb-custom-heading-after-color'         => '#222222',
				'--ystdtb-custom-heading-after-color-rgb'     => 'rgb(34,34,34)',
				'--ystdtb-custom-heading-after-color-rgba'    => 'rgba(34,34,34,var(--ystdtb-custom-heading-after-color-rgba-opacity,1))',
				'background-color'                            => '#ffffff',
				'--ystdtb-custom-heading-after-background-color'      => '#ffffff',
				'--ystdtb-custom-heading-after-background-color-rgb'  => 'rgb(255,255,255)',
				'--ystdtb-custom-heading-after-background-color-rgba' => 'rgba(255,255,255,var(--ystdtb-custom-heading-after-background-color-rgba-opacity,1))',
			],
		];
		$this->assertEquals( $expected, \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'after' ) );
	}

	function test_parse_styles_pseudo_elements_base() {
		$input = [
			'enable'          => true,
			'fontSize'        => [
				'desktop' => '16px',
			],
			'color'           => '#222222',
			'backgroundColor' => '#ffffff',
			'margin'          => [
				'desktop' => [
					'top'    => '10px',
					'bottom' => '20px',
				],
				'tablet'  => [
					'top'    => '11px',
					'bottom' => '21px',
				],
			],
		];

		$expected = [
			'desktop' => [
				'content'                                      => '""',
				'font-size'                                    => '16px',
				'color'                                        => '#222222',
				'--ystdtb-custom-heading-before-color'         => '#222222',
				'--ystdtb-custom-heading-before-color-rgb'     => 'rgb(34,34,34)',
				'--ystdtb-custom-heading-before-color-rgba'    => 'rgba(34,34,34,var(--ystdtb-custom-heading-before-color-rgba-opacity,1))',
				'background-color'                             => '#ffffff',
				'--ystdtb-custom-heading-before-background-color'      => '#ffffff',
				'--ystdtb-custom-heading-before-background-color-rgb'  => 'rgb(255,255,255)',
				'--ystdtb-custom-heading-before-background-color-rgba' => 'rgba(255,255,255,var(--ystdtb-custom-heading-before-background-color-rgba-opacity,1))',
				'margin-top'                                   => '10px',
				'margin-bottom'                                => '20px',
			],
			'tablet'  => [
				'margin-top'    => '11px',
				'margin-bottom' => '21px',
			],
		];
		$this->assertEquals( $expected, \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'before' ) );
	}

	/**
	 * アイコン使用時、fontSize がレスポンシブ指定（responsiveFontSize）でも
	 * width / height は 1em で固定出力されることを保証する.
	 *
	 * 旧実装では `empty($styles['fontSize'])` の判定を見ていたため、
	 * responsiveFontSize 指定で fontSize 単一値が空のケースで width/height の補完が機能しないことがあった.
	 */
	public function test_parse_styles_pseudo_elements_icon_with_responsive_font_size() {
		$svg   = '<svg width="100" height="100"></svg>';
		$input = [
			'enable'             => true,
			'content'            => $svg,
			'icon'               => 'circle',
			'responsiveFontSize' => [
				'desktop' => '2em',
				'tablet'  => '1.8em',
				'mobile'  => '1.5em',
			],
		];

		$result = \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'before' );

		// width / height は 1em で固定.
		$this->assertEquals( '1em', $result['desktop']['width'] );
		$this->assertEquals( '1em', $result['desktop']['height'] );
		// responsiveFontSize は font-size として各デバイスに反映される.
		$this->assertEquals( '2em', $result['desktop']['font-size'] );
		$this->assertEquals( '1.8em', $result['tablet']['font-size'] );
		$this->assertEquals( '1.5em', $result['mobile']['font-size'] );
	}

	/**
	 * アイコン使用時、fontSize にオブジェクト形式（desktop/tablet/mobile）で
	 * レスポンシブ値が直接入っているケースでも、各デバイスの font-size として出力される.
	 */
	public function test_parse_styles_pseudo_elements_icon_with_font_size_object() {
		$svg   = '<svg width="100" height="100"></svg>';
		$input = [
			'enable'   => true,
			'content'  => $svg,
			'icon'     => 'circle',
			'fontSize' => [
				'desktop' => '2em',
				'tablet'  => '1.8em',
				'mobile'  => '1.5em',
			],
		];

		$result = \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements( $input, 'before' );

		$this->assertEquals( '2em', $result['desktop']['font-size'] );
		$this->assertEquals( '1.8em', $result['tablet']['font-size'] );
		$this->assertEquals( '1.5em', $result['mobile']['font-size'] );
	}

	/**
	 * 文字の content は、バックスラッシュを残したまま " で囲んで出力されることを確認.
	 *
	 * @dataProvider data_content_with_backslash
	 *
	 * @param string $content  入力した content.
	 * @param string $expected 出力される content.
	 */
	public function test_parse_styles_pseudo_elements_keeps_backslash( $content, $expected ) {
		$result = \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements(
			[
				'enable'  => true,
				'content' => $content,
			],
			'before'
		);

		$this->assertSame( $expected, $result['desktop']['content'] );
	}

	/**
	 * バックスラッシュを含む content と出力結果.
	 *
	 * @return array
	 */
	public function data_content_with_backslash() {
		return [
			'引用符あり'          => [ '"\f101"', '"\f101"' ],
			'シングルクォート'       => [ "'\\f101'", '"\f101"' ],
			'引用符なし'          => [ '\f101', '"\f101"' ],
			'途中の引用符'         => [ '"a\"b"', '"a\"b"' ],
			'末尾に余ったバックスラッシュ' => [ '"01\\"', '"01"' ],
			'エスケープした末尾'      => [ '"01\\\\\\\\"', '"01\\\\\\\\"' ],
			'バックスラッシュだけ'     => [ '\\', '""' ],
		];
	}

	/**
	 * SVGアイコンに残ったバックスラッシュは、出力時に取り除かれることを確認.
	 */
	public function test_parse_styles_pseudo_elements_icon_removes_backslash() {
		$svg    = '<svg width="100" height="100"></svg>';
		$result = \ystandard_toolbox\Util\Styles::parse_styles_pseudo_elements(
			[
				'enable'  => true,
				'content' => addslashes( $svg ),
			],
			'before'
		);

		$this->assertSame( '""', $result['desktop']['content'] );
		$this->assertStringContainsString( rawurlencode( $svg ), $result['desktop']['mask-image'] );
	}
}
