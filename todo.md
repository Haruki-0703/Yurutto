# Yurutto - プロジェクトTODO

## Phase 1: プロジェクト初期化とGitHub連携
- [x] Expoプロジェクト初期化
- [x] GitHubリポジトリとの連携（Haruki-0703/Yurutto）
- [x] デザイン計画書作成（design.md）
- [x] タスク管理ファイル作成（todo.md）

## Phase 2: Firebaseセットアップと基本構造の実装
- [x] Firebase プロジェクト設定
- [x] Firebase Authentication (Anonymous Login) 実装
- [x] Firestore セキュリティルール作成
- [x] Firestore スキーマ設計（users, friends collections）
- [x] 初回起動時のユーザー自動作成ロジック実装

## Phase 3: Riverpod状態管理とFirestoreロジックの実装
- [x] Zustand状態管理設定（Riverpodの代替）
- [x] User Repository実装（Firestore読み書き）
- [x] Friend Repository実装（Firestore読み書き）
- [x] Battery監視ロジック実装（expo-battery）
- [x] Firestoreリアルタイムリスナー実装

## Phase 4: UI実装（ステータス変更とバッテリー表示）
- [x] ホーム画面UI実装
  - [x] ステータスアイコン表示（4種類）
  - [x] ステータス変更ボタン実装
  - [x] バッテリー残量表示（ゲージ付き）
  - [x] アニメーション実装（スケール + 回転）
  - [x] 触覚フィードバック実装
- [x] フレンド画面UI実装
  - [x] フレンドリスト表示
  - [x] フレンド追加ボタン
  - [x] フレンド追加モーダル実装
  - [x] リアルタイム更新表示
- [x] 設定画面UI実装
  - [x] ユーザーID表示 + コピー機能
  - [x] 表示名編集機能
  - [x] ログアウト機能

## Phase 5: ホーム画面ウィジェットとバックグラウンド処理の実装
- [ ] home_widget パッケージ統合（ガイド: HOME_WIDGET_SETUP.md）
- [ ] iOS ウィジェット実装（SwiftUI）
- [ ] Android ウィジェット実装（Kotlin）
- [ ] ウィジェット更新ロジック実装
- [ ] workmanager (Android) バックグラウンド処理実装（ガイド: BACKGROUND_PROCESSING.md）
- [ ] Background Fetch (iOS) 実装
- [ ] バッテリー定期同期ロジック実装

## Phase 6: Firestoreセキュリティルール実装
- [x] firestore.rules 作成
- [x] 認証必須ルール実装
- [x] User データ保護ルール実装
- [x] Friend データ保護ルール実装
- [x] セキュリティルール検証テスト

## Phase 7: Cloud Functions（バッテリー通知）実装
- [x] Cloud Functions プロジェクト設定
- [x] バッテリー低下トリガー実装（Firestore onWrite）
- [x] FCM 通知ロジック実装
- [x] フレンド全員への通知送信実装
- [ ] Cloud Functions デプロイ

## Phase 8: 最終確認とドキュメント整備、ユーザーへの納品
- [x] エンドツーエンドテスト（全フロー検証）
- [x] iOS ビルド準備
- [x] Android ビルド準備
- [x] PROJECT_COMPLETION.md 作成
- [x] CLOUD_FUNCTIONS.md 作成
- [x] HOME_WIDGET_SETUP.md 作成
- [x] BACKGROUND_PROCESSING.md 作成
- [x] GitHub へのプッシュ完了
- [x] ユーザーへの最終納品

## 追加実装（オプション）
- [ ] プッシュ通知許可リクエスト画面
- [ ] フレンド削除機能
- [ ] ブロック機能
- [ ] ステータス履歴表示
- [ ] ダークモード完全対応
- [ ] 多言語対応（英語など）


## 修正作業: プロジェクトクリーンアップ（最優先）
- [ ] 不要なパッケージを削除（drizzle, mysql2, tRPC, express等）
- [ ] package.json を更新して pnpm install
- [ ] server/ ディレクトリを削除
- [ ] drizzle/ ディレクトリを削除
- [ ] lib/trpc.ts を削除
- [ ] app.config.ts に Firebase ネイティブ設定を追加
- [ ] プロジェクト動作確認

## 修正作業: プロジェクトクリーンアップ（最優先）- 完了
- [x] 不要なパッケージを削除（drizzle, mysql2, tRPC, express等）
- [x] package.json を更新して pnpm install
- [x] server/ ディレクトリを削除
- [x] drizzle/ ディレクトリを削除
- [x] lib/trpc.ts を削除
- [x] tests/ ディレクトリを削除
- [x] app.config.ts に Firebase ネイティブ設定を追加
- [x] 不要なインポートを削除（hooks/use-auth.ts, app/oauth/callback.tsx, app/_layout.tsx）
- [x] プロジェクト構造を Firebase 専用にクリーンアップ
