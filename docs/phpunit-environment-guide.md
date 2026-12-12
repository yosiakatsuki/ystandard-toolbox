# yStandard シリーズ PHPUnit テスト環境ガイド

yStandard シリーズ（yStandard テーマ、yStandard Blocks、yStandard Toolbox）共通の PHPUnit テスト環境構築ガイド。

## 方針

- WordPress本体・Gutenbergのテスト環境に合わせる
- ローカルのPHPUnitはPlayground CLIで実行し、Dockerを不要にする
- CIの実行経路はプロジェクトごとに選び、外部配布ZIPへ依存する場合はPlayground CLIを使用する

## 前提条件

- Node.js 20.18以降がインストール済み
- `@wp-playground/cli`がプロジェクトのdevDependenciesに含まれている

## 各ファイルの設定

### composer.json

`require-dev` に以下を設定する。WordPress 本体・Gutenberg と同じバージョンレンジに揃える。

```json
{
  "require-dev": {
    "dealerdirect/phpcodesniffer-composer-installer": "^1.0",
    "squizlabs/php_codesniffer": "^3.5",
    "phpcompatibility/phpcompatibility-wp": "^2.1.3",
    "wp-coding-standards/wpcs": "^3.0",
    "sirbrillig/phpcs-variable-analysis": "^2.8",
    "wp-phpunit/wp-phpunit": "7.1.*",
    "phpunit/phpunit": "^9.6",
    "yoast/phpunit-polyfills": "^1.1.0"
  }
}
```

各パッケージの役割:

| パッケージ | バージョン | 役割 |
|---|---|---|
| `phpunit/phpunit` | `^9.6` | PHP 7.4〜8.3 対応。WP 本体と同系統 |
| `yoast/phpunit-polyfills` | `^1.1.0` | PHPUnit バージョン間の互換性。WP 本体と同じ |
| `wp-phpunit/wp-phpunit` | `7.1.*` | WordPress 7.1のコアテストライブラリ |
| `wp-coding-standards/wpcs` | `^3.0` | WordPress コーディング規約。WP 本体と同じ |
| `phpcompatibility/phpcompatibility-wp` | `^2.1.3` | WordPress 向け PHP 互換性チェック |
| `dealerdirect/phpcodesniffer-composer-installer` | `^1.0` | PHPCS スタンダードの自動インストーラ |
| `sirbrillig/phpcs-variable-analysis` | `^2.8` | 未使用変数の検出 |

#### 選定理由

- **PHPUnit 9.6**（10 ではない）: PHP 7.4 をサポートするため。PHPUnit 10 は PHP 8.1+ が必要
- **phpunit-polyfills ^1.1.0**（2.0 ではない）: WordPress 本体・Gutenberg と同じバージョンレンジ
- **phpcompatibility-wp**（php-compatibility ではない）: WordPress 向けの追加ルールを含む。WP 本体と同じ

### phpunit.xml.dist

```xml
<?xml version="1.0"?>
<phpunit
	bootstrap="phpunit/bootstrap.php"
	backupGlobals="false"
	colors="true"
	convertErrorsToExceptions="true"
	convertNoticesToExceptions="true"
	convertWarningsToExceptions="true"
	>
	<testsuites>
		<testsuite name="プロジェクト名">
			<directory prefix="test-" suffix=".php">./phpunit/</directory>
			<exclude>./phpunit/test-sample.php</exclude>
		</testsuite>
	</testsuites>
</phpunit>
```

ポイント:

- **`<testsuite name="...">`**: `name` 属性は必須（PHPUnit 10 で必須化。9 でも指定すべき）
- **`convertErrorsToExceptions` 等**: WordPress 本体がまだ維持しているため残す
- **`prefix="test-"`**: テストファイルは `test-` で始まる命名規則

### phpunit/bootstrap.php

```php
<?php
/**
 * PHPUnit bootstrap file
 *
 * @package プロジェクト名
 */

// Composer の自動ロード.
require_once dirname( __DIR__ ) . '/vendor/autoload.php';

// Playground内のwp-phpunitからテスト設定を読み込めるようにする.
if ( file_exists( '/wordpress/wp-load.php' ) ) {
	putenv( 'WP_PHPUNIT__TESTS_CONFIG=' . __DIR__ . '/wp-tests-config.php' );
	// 毎回生成されるPlaygroundのDBをそのままテストに使用する.
	putenv( 'WP_TESTS_SKIP_INSTALL=1' );
	putenv( 'WP_PHPUNIT__TABLE_PREFIX=wp_' );
}

require_once __DIR__ . '/wp-tests-config.php';

// WP テストディレクトリの検出.
$_tests_dir = getenv( 'WP_TESTS_DIR' );

if ( ! $_tests_dir ) {
	$_tests_dir = getenv( 'WP_PHPUNIT__DIR' );
}

if ( ! $_tests_dir ) {
	$_try_tests_dir = __DIR__ . '/../../../../tests/phpunit';
	if ( file_exists( $_try_tests_dir . '/includes/functions.php' ) ) {
		$_tests_dir = $_try_tests_dir;
	}
}

if ( ! $_tests_dir ) {
	$_tests_dir = '/tmp/wordpress-tests-lib';
}

require_once $_tests_dir . '/includes/functions.php';

// Gutenberg の外部スクリプト読み込みを無効化.
define( 'GUTENBERG_LOAD_VENDOR_SCRIPTS', false );

/**
 * テスト対象のプラグイン/テーマを読み込む.
 */
function _manually_load_plugin() {
	// プラグインの場合:
	require dirname( __DIR__ ) . '/プラグインのメインファイル.php';

	// テーマの場合（テーマの functions.php は自動的に読み込まれるため、
	// 追加のセットアップが必要な場合のみ記述）:
	// switch_theme( 'テーマディレクトリ名' );
}

tests_add_filter( 'muplugins_loaded', '_manually_load_plugin' );

/**
 * セットアップ中の wp_die をキャッチ.
 *
 * @param string|WP_Error $message エラーメッセージ.
 *
 * @throws Exception wp_die が呼ばれた場合.
 */
function fail_if_died( $message ) {
	if ( is_wp_error( $message ) ) {
		$message = $message->get_error_message();
	}

	throw new Exception( 'WordPress died: ' . $message );
}

tests_add_filter( 'wp_die_handler', 'fail_if_died' );

// WP テスト環境を起動.
require $_tests_dir . '/includes/bootstrap.php';

// テスト実行中は通常の wp_die ハンドラに戻す.
remove_filter( 'wp_die_handler', 'fail_if_died' );
```

#### カスタマイズのポイント

- `_manually_load_plugin()` 内でテスト対象のプラグイン/テーマを読み込む
- 依存プラグインがある場合は同じ関数内で先に読み込む

### phpunit/wp-tests-config.php

Playground CLIで実行するときだけWordPressとDBの設定を定義する。

```php
<?php

// Playground CLIのWordPressテスト環境.
if ( file_exists( '/wordpress/wp-load.php' ) ) {
	defined( 'ABSPATH' ) || define( 'ABSPATH', '/wordpress/' );
	defined( 'DB_NAME' ) || define( 'DB_NAME', 'wordpress' );
	defined( 'DB_USER' ) || define( 'DB_USER', 'root' );
	defined( 'DB_PASSWORD' ) || define( 'DB_PASSWORD', '' );
	defined( 'DB_HOST' ) || define( 'DB_HOST', 'localhost' );
	defined( 'DB_CHARSET' ) || define( 'DB_CHARSET', 'utf8' );
	defined( 'DB_COLLATE' ) || define( 'DB_COLLATE', '' );
}

defined( 'WP_TESTS_DOMAIN' ) || define( 'WP_TESTS_DOMAIN', 'example.org' );
defined( 'WP_TESTS_EMAIL' ) || define( 'WP_TESTS_EMAIL', 'admin@example.org' );
defined( 'WP_TESTS_TITLE' ) || define( 'WP_TESTS_TITLE', 'Test Blog' );

defined( 'WP_PHP_BINARY' ) || define( 'WP_PHP_BINARY', 'php' );
```

### package.json テストスクリプト

```json
{
  "scripts": {
    "test:unit:php": "wp-playground-cli php --auto-mount --wp=7.1 --php=8.3 -- /wordpress/wp-content/plugins/プラグインディレクトリ名/vendor/bin/phpunit -c /wordpress/wp-content/plugins/プラグインディレクトリ名/phpunit.xml.dist"
  }
}
```

ポイント:

- **`wp-playground-cli php --auto-mount`**: リポジトリをPlaygroundへ自動マウントし、ローカルのPHPUnitを実行
- **`--wp` / `--php`**: テストに使うWordPressとPHPのバージョンを固定
- **`vendor/bin/phpunit`**（グローバルの`phpunit`ではない）: プロジェクトのPHPUnitバージョンを明示して実行

### .gitignore に追加するエントリ

```
tsconfig.tsbuildinfo
.phpunit.result.cache
```

- `tsconfig.tsbuildinfo`: TypeScript インクリメンタルビルドキャッシュ
- `.phpunit.result.cache`: PHPUnit テスト結果キャッシュ（失敗テスト優先実行用）

## テストファイルの配置

```
phpunit/
├── bootstrap.php          # PHPUnit ブートストラップ
├── test-機能名.php         # テストファイル（test- プレフィックス）
└── data/                  # テストデータ（必要に応じて）
```

## 実行方法

### テスト実行

```bash
# npm スクリプト経由
npm run test:unit:php
```

Playground CLIは実行ごとに一時的なWordPress環境を作成するため、事前の起動・停止操作は不要。

### composer.json変更後

ホスト側で`composer install`を実行する。

## 既存プロジェクトからの移行チェックリスト

古い設定から移行する場合の確認項目:

- [ ] `composer.json`: `phpunit/phpunit` を `^9.6` に更新
- [ ] `composer.json`: `yoast/phpunit-polyfills` を `^1.1.0` に更新
- [ ] `composer.json`: `wp-phpunit/wp-phpunit` を `7.1.*` に更新
- [ ] `composer.json`: `wp-coding-standards/wpcs` を `^3.0` に更新
- [ ] `composer.json`: `dealerdirect/phpcodesniffer-composer-installer` を `^1.0` に更新
- [ ] `composer.json`: `phpcompatibility/php-compatibility` を `phpcompatibility/phpcompatibility-wp` `^2.1.3` に変更
- [ ] `package.json`: `@wp-playground/cli`をdevDependenciesへ追加
- [ ] `package.json`: ローカルのPHPUnitを`wp-playground-cli php --auto-mount`へ変更
- [ ] `phpunit/bootstrap.php`: Playground用の`WP_PHPUNIT__TESTS_CONFIG`を設定
- [ ] `phpunit/wp-tests-config.php`: Playground用のWordPress・DB設定を追加
- [ ] `phpunit.xml.dist`: `<testsuite>` に `name` 属性を追加
- [ ] `package.json`: テストスクリプトの`phpunit`を`vendor/bin/phpunit`に変更
- [ ] `.gitignore`: `tsconfig.tsbuildinfo` と `.phpunit.result.cache` を追加
- [ ] `composer update` を実行して `composer.lock` を更新
- [ ] `.wp-env.json`と`@wordpress/env`、wp-env用スクリプトを削除
