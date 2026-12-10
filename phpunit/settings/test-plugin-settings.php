<?php
/**
 * プラグイン設定の一括保存テスト
 *
 * Plugin_Settings::update_plugin_settings_all() は、サイトデザイン拡張の画面から
 * 設定全体を受け取り、セクションごとに保存する。
 *
 * - unfiltered_html の権限がある場合は、フォント設定（font_edit）も保存する
 * - unfiltered_html の権限がない場合は、フォント設定だけを保存の対象から外し、ほかの設定は保存する
 *
 * @package ystandard_toolbox
 */

class Settings_Plugin_Settings_Test extends WP_UnitTestCase {

	public function tear_down() {
		delete_option( \ystandard_toolbox\Config::OPTION_NAME );
		wp_set_current_user( 0 );
		parent::tear_down();
	}

	/**
	 * 一括保存の REST リクエストを作成するヘルパー。
	 *
	 * @param array $data 送信する設定。
	 *
	 * @return \WP_REST_Request
	 */
	private function create_request( $data ) {
		$request = new \WP_REST_Request( 'POST', '/ystdtb/v1/update_plugin_settings_all' );
		$request->set_header( 'Content-Type', 'application/json' );
		$request->set_body( wp_json_encode( $data ) );

		return $request;
	}

	/**
	 * unfiltered_html の権限がある管理者は、フォント設定とほかの設定をまとめて保存できることを確認。
	 */
	public function test_update_plugin_settings_all_saves_font_with_unfiltered_html() {
		wp_set_current_user( self::factory()->user->create( [ 'role' => 'administrator' ] ) );

		$instance = new \ystandard_toolbox\Plugin_Settings();
		$instance->update_plugin_settings_all(
			$this->create_request(
				[
					\ystandard_toolbox\Font::OPTION_NAME => [ 'html' => '<link rel="stylesheet" href="https://example.com/font.css">' ],
					'test_section'                       => [ 'value' => 'saved' ],
				]
			)
		);

		$this->assertSame(
			'<link rel="stylesheet" href="https://example.com/font.css">',
			\ystandard_toolbox\Option::get_option( \ystandard_toolbox\Font::OPTION_NAME, 'html' )
		);
		$this->assertSame( 'saved', \ystandard_toolbox\Option::get_option( 'test_section', 'value' ) );
	}

	/**
	 * unfiltered_html の権限がないユーザー（マルチサイトのサイト管理者など）からの保存では、
	 * フォント設定を変更せず、ほかの設定は保存することを確認。
	 */
	public function test_update_plugin_settings_all_skips_font_without_unfiltered_html() {
		\ystandard_toolbox\Option::update_plugin_option(
			\ystandard_toolbox\Font::OPTION_NAME,
			[ 'html' => '<meta name="before" />' ]
		);
		wp_set_current_user( self::factory()->user->create( [ 'role' => 'administrator' ] ) );
		// マルチサイトや DISALLOW_UNFILTERED_HTML の環境と同じく、管理者でも権限がない状態にする.
		add_filter(
			'map_meta_cap',
			function ( $caps, $cap ) {
				// 確認対象の権限だけを拒否し、ほかの権限には影響させない.
				if ( 'unfiltered_html' === $cap ) {
					return [ 'do_not_allow' ];
				}
				return $caps;
			},
			10,
			2
		);

		$instance = new \ystandard_toolbox\Plugin_Settings();
		$instance->update_plugin_settings_all(
			$this->create_request(
				[
					\ystandard_toolbox\Font::OPTION_NAME => [ 'html' => '<script>alert(1)</script>' ],
					'test_section'                       => [ 'value' => 'saved' ],
				]
			)
		);

		$this->assertSame(
			'<meta name="before" />',
			\ystandard_toolbox\Option::get_option( \ystandard_toolbox\Font::OPTION_NAME, 'html' )
		);
		$this->assertSame( 'saved', \ystandard_toolbox\Option::get_option( 'test_section', 'value' ) );
	}
}
