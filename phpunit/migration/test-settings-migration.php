<?php
/**
 * v1形式で保存された設定の変換 PHPUnit テスト
 *
 * @package ystandard-toolbox
 */

use ystandard_toolbox\Code;
use ystandard_toolbox\Config;
use ystandard_toolbox\Font;
use ystandard_toolbox\Option;
use ystandard_toolbox\Settings_Migration;

/**
 * v1形式で保存された設定の変換テスト
 */
class Settings_Migration_Test extends WP_UnitTestCase {

	/**
	 * 変換前の状態にする
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();
		delete_option( Settings_Migration::OPTION_NAME );
		delete_option( Code::OPTION_NAME );
		delete_option( Config::OPTION_NAME );
	}

	/**
	 * 入力例のコード
	 *
	 * @return array
	 */
	private function get_code() {
		return [
			'head'       => '<script async src="https://example.com/a.js"></script>' . "\n" . '<script>var re = /\d+/; var name = \'abc\';</script>',
			'body_open'  => '',
			'body_close' => '<script>document.write(\'<script src="/b.js"><\/script>\');</script>',
		];
	}

	/**
	 * v1形式のコード追加が変換され、公開ページへ入力どおりに出力されることを確認する
	 *
	 * @return void
	 */
	public function test_v1_code_is_converted() {
		$code = $this->get_code();
		// v1はWordPressがエスケープした$_POSTの値を、そのまま保存していた.
		update_option( Code::OPTION_NAME, wp_slash( $code ) );

		Settings_Migration::maybe_migrate();

		$this->assertSame( $code, get_option( Code::OPTION_NAME ) );
		ob_start();
		( new Code() )->add_head();
		$this->assertSame( $code['head'] . PHP_EOL, ob_get_clean() );
	}

	/**
	 * v1形式のフォント設定だけが変換され、ほかのプラグイン設定は変わらないことを確認する
	 *
	 * @return void
	 */
	public function test_v1_font_is_converted() {
		$font  = [
			'html'   => '<link href="https://fonts.googleapis.com/css2?family=Roboto" rel="stylesheet">',
			'family' => '"Noto Sans JP", sans-serif',
		];
		$other = [ 'text' => 'a\\"b' ];
		update_option(
			Config::OPTION_NAME,
			[
				Font::OPTION_NAME => wp_slash( $font ),
				'other'           => $other,
			]
		);

		Settings_Migration::maybe_migrate();

		$this->assertSame( $font, Option::get_option( Font::OPTION_NAME ) );
		$this->assertSame( $other, Option::get_option( 'other' ) );
	}

	/**
	 * 現在の形式で保存した設定は変わらないことを確認する
	 *
	 * @dataProvider data_current_code
	 *
	 * @param string $head コード.
	 *
	 * @return void
	 */
	public function test_current_code_is_not_converted( $head ) {
		update_option( Code::OPTION_NAME, [ 'head' => $head ] );

		Settings_Migration::maybe_migrate();

		$this->assertSame( $head, Code::get_option( 'head' ) );
	}

	/**
	 * 現在の形式で保存したコード
	 *
	 * @return array
	 */
	public function data_current_code() {
		return [
			'引用符あり'             => [ '<script src="https://example.com/a.js"></script>' ],
			'引用符とバックスラッシュ'      => [ '<script>var re = /\d+/; var name = \'abc\';</script>' ],
			'一部の引用符だけエスケープ'     => [ '<script>var text = "a \"b\" c";</script>' ],
			'引用符なしのバックスラッシュ'    => [ '<script>var re = /\d\\\\/;</script>' ],
			'引用符もバックスラッシュもない' => [ '<script>alert(1)</script>' ],
		];
	}

	/**
	 * 途中で止まって再実行されても、二重に変換されないことを確認する
	 *
	 * @return void
	 */
	public function test_conversion_is_safe_to_repeat() {
		$code = $this->get_code();
		update_option( Code::OPTION_NAME, wp_slash( $code ) );

		Settings_Migration::maybe_migrate();
		delete_option( Settings_Migration::OPTION_NAME );
		Settings_Migration::maybe_migrate();

		$this->assertSame( $code, get_option( Code::OPTION_NAME ) );
	}

	/**
	 * 対象の設定がなくても記録を残し、次回以降はDBに問い合わせないことを確認する
	 *
	 * @return void
	 */
	public function test_recorded_version_skips_database_access() {
		global $wpdb;

		Settings_Migration::maybe_migrate();
		$this->assertSame( Settings_Migration::DATA_VERSION, get_option( Settings_Migration::OPTION_NAME ) );
		$this->assertFalse( get_option( Code::OPTION_NAME ) );

		// 次のページ表示と同じく、自動読み込みの設定だけがメモリーにある状態にする.
		wp_cache_flush();
		$options = wp_load_alloptions();
		$this->assertArrayHasKey( Settings_Migration::OPTION_NAME, $options );

		$queries = $wpdb->num_queries;
		Settings_Migration::maybe_migrate();
		$this->assertSame( $queries, $wpdb->num_queries );
	}
}
