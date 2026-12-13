<?php
/**
 * v1形式で保存された設定の変換
 *
 * @package ystandard-toolbox
 * @author  yosiakatsuki
 * @license GPL-2.0+
 */

namespace ystandard_toolbox;

defined( 'ABSPATH' ) || die();

/**
 * Class Settings_Migration.
 *
 * v1の設定画面では、引用符などの前にバックスラッシュが付いた状態でコード追加・フォント設定を保存していた。
 * 入力どおりに保存する現在の形式へ、更新後の最初のアクセスで1回だけ変換する。
 *
 * v1からの更新を考慮しなくてよくなったら、このファイルと inc/load.php の読み込み、
 * Option::delete_all_plugin_data() の指定を削除する。
 */
class Settings_Migration {

	/**
	 * 変換済みのデータ形式を記録する設定名.
	 */
	const OPTION_NAME = 'ystdtb_data_version';

	/**
	 * 現在のデータ形式のバージョン.
	 */
	const DATA_VERSION = 'v2';

	/**
	 * Constructor.
	 */
	public function __construct() {
		// 公開ページのコード出力より前に変換する.
		add_action( 'init', [ __CLASS__, 'maybe_migrate' ], 1 );
	}

	/**
	 * 未変換の場合だけ設定を変換する.
	 *
	 * @return void
	 */
	public static function maybe_migrate() {
		if ( self::DATA_VERSION === get_option( self::OPTION_NAME ) ) {
			return;
		}
		self::migrate_code();
		self::migrate_font();
		// 対象の設定がなくても記録し、次回以降はDBに問い合わせずに判定できるようにする.
		update_option( self::OPTION_NAME, self::DATA_VERSION, true );
	}

	/**
	 * コード追加の設定を変換する.
	 *
	 * @return void
	 */
	private static function migrate_code() {
		$option = get_option( Code::OPTION_NAME, null );
		if ( self::is_slashed( $option ) ) {
			update_option( Code::OPTION_NAME, wp_unslash( $option ) );
		}
	}

	/**
	 * フォント設定を変換する.
	 *
	 * @return void
	 */
	private static function migrate_font() {
		$option = Option::get_option( Font::OPTION_NAME, '', null );
		if ( self::is_slashed( $option ) ) {
			Option::update_plugin_option( Font::OPTION_NAME, wp_unslash( $option ) );
		}
	}

	/**
	 * v1形式で保存された設定か判定する.
	 *
	 * v1形式では、すべての引用符とバックスラッシュの前にバックスラッシュが付く。
	 * 引用符を含まない設定は、入力されたバックスラッシュと区別できないため対象にしない。
	 *
	 * @param mixed $option 設定.
	 *
	 * @return bool
	 */
	private static function is_slashed( $option ) {
		if ( ! is_array( $option ) ) {
			return false;
		}
		$text = '';
		array_walk_recursive(
			$option,
			function ( $value ) use ( &$text ) {
				if ( is_string( $value ) ) {
					$text .= $value . "\n";
				}
			}
		);
		if ( ! preg_match( '/\\\\["\']/', $text ) ) {
			return false;
		}
		// エスケープされた文字を取り除き、エスケープされていない文字が残るかを確認する.
		$unescaped = preg_replace( '/\\\\[\\\\"\'0]/', '', $text );

		return is_string( $unescaped ) && ! preg_match( '/[\\\\"\']/', $unescaped );
	}
}

new Settings_Migration();
