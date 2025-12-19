# Yurutto - プロジェクト完成ドキュメント

## プロジェクト概要

**Yurutto（ゆるっと）** は、位置情報を共有せず、「今のステータス（暇・集中など）」と「バッテリー残量」だけを親しい友人と共有する、低ストレスなSNSアプリです。

---

## 実装完了内容

### ✅ Phase 1: プロジェクト初期化とGitHub連携
- Expo + React Native + TypeScript のスカフォールド構築
- GitHub リポジトリ（Haruki-0703/Yurutto）との連携
- デザイン計画書（design.md）作成
- タスク管理ファイル（todo.md）作成

### ✅ Phase 2: Firebase セットアップと基本構造
- Firebase Anonymous Authentication 実装
- Firestore データスキーマ定義
  - `users/{uid}` - ユーザー情報
  - `users/{uid}/friends` - フレンドリスト
- User/Friend Repository 実装（Firestore 読み書き）
- 初回起動時の自動ユーザー作成ロジック

### ✅ Phase 3: 状態管理とロジック実装
- Zustand 状態管理ストア
  - `auth.store.ts` - 認証状態
  - `user.store.ts` - ユーザー情報
- バッテリー監視サービス（expo-battery）
- Firestore リアルタイムリスナー

### ✅ Phase 4: UI 実装
**ホーム画面:**
- ステータス変更（4種類：暇・集中・寝てる・忙しい）
- バッテリー残量表示（ゲージ付き）
- アニメーション（スケール + 回転）
- 触覚フィードバック

**フレンド画面:**
- フレンドリスト表示
- フレンド追加モーダル
- リアルタイム更新表示

**設定画面:**
- ユーザー ID 表示 + コピー機能
- 表示名編集機能
- ログアウト機能

**タブナビゲーション:**
- ホーム、フレンド、設定の3つのタブ

### ✅ Phase 6: Firestore セキュリティルール
- `firestore.rules` 実装
- 認証必須ルール
- User データ保護（本人のみ更新可能）
- Friend データ保護（本人のみ作成・削除可能）

### ✅ Phase 7: Cloud Functions
- バッテリー低下通知ロジック（TypeScript）
- フレンド追加通知ロジック
- FCM 統合
- CLOUD_FUNCTIONS.md ガイド作成

### ✅ テスト
- Firebase 設定検証テスト（7/7 パス）

---

## 次のステップ（オプション実装）

### Phase 5: ホーム画面ウィジェット実装
**ガイド:** `HOME_WIDGET_SETUP.md` 参照

実装内容：
- iOS WidgetKit 実装（SwiftUI）
- Android App Widgets 実装
- ウィジェット更新ロジック

### Phase 5: バックグラウンド処理実装
**ガイド:** `BACKGROUND_PROCESSING.md` 参照

実装内容：
- iOS Background Fetch
- Android WorkManager
- 定期的なバッテリー監視・更新

---

## ファイル構造

```
yurutto/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx          # タブナビゲーション
│   │   ├── index.tsx            # ホーム画面
│   │   ├── friends.tsx          # フレンド画面
│   │   └── settings.tsx         # 設定画面
│   ├── _layout.tsx              # ルートレイアウト
│   └── modal.tsx                # モーダル例
├── lib/
│   ├── firebase.ts              # Firebase 初期化
│   ├── firebase.config.ts       # Firebase 設定
│   ├── init/
│   │   └── firebase.init.ts     # Firebase 初期化ロジック
│   ├── repositories/
│   │   ├── user.repository.ts   # User CRUD
│   │   └── friend.repository.ts # Friend CRUD
│   ├── services/
│   │   ├── battery.service.ts   # バッテリー監視
│   │   ├── widget.service.ts    # ウィジェット更新（オプション）
│   │   └── background.service.ts # バックグラウンド処理（オプション）
│   ├── store/
│   │   ├── auth.store.ts        # 認証ストア
│   │   └── user.store.ts        # ユーザーストア
│   └── types/
│       └── firestore.ts         # Firestore スキーマ型定義
├── hooks/
│   └── use-firebase-auth.ts     # Firebase 認証 Hook
├── components/
│   ├── themed-text.tsx          # テーマ対応テキスト
│   ├── themed-view.tsx          # テーマ対応ビュー
│   └── ui/
│       └── icon-symbol.tsx      # アイコンマッピング
├── constants/
│   └── theme.ts                 # テーマ設定
├── __tests__/
│   └── firebase.test.ts         # Firebase 設定テスト
├── firestore.rules              # Firestore セキュリティルール
├── design.md                    # デザイン計画書
├── todo.md                      # タスク管理
├── CLOUD_FUNCTIONS.md           # Cloud Functions ガイド
├── HOME_WIDGET_SETUP.md         # ウィジェット実装ガイド（オプション）
├── BACKGROUND_PROCESSING.md     # バックグラウンド処理ガイド（オプション）
└── app.config.ts                # Expo 設定
```

---

## 環境変数設定

以下の環境変数を設定してください（Firebase コンソールから取得）：

```
EXPO_PUBLIC_FIREBASE_API_KEY=<your-api-key>
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=<your-auth-domain>
EXPO_PUBLIC_FIREBASE_PROJECT_ID=<your-project-id>
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=<your-storage-bucket>
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=<your-messaging-sender-id>
EXPO_PUBLIC_FIREBASE_APP_ID=<your-app-id>
```

---

## デプロイメント手順

### 1. Firestore セキュリティルールをデプロイ

```bash
firebase deploy --only firestore:rules
```

### 2. Cloud Functions をデプロイ

```bash
# Cloud Functions プロジェクトを初期化（CLOUD_FUNCTIONS.md 参照）
firebase deploy --only functions
```

### 3. iOS ビルド

```bash
cd ios
pod install
cd ..
eas build --platform ios
```

### 4. Android ビルド

```bash
eas build --platform android
```

---

## テスト方法

### Expo Go でのテスト

1. iOS/Android デバイスに Expo Go をインストール
2. 開発サーバーを起動：
   ```bash
   pnpm expo start
   ```
3. QR コードをスキャンしてアプリを起動

### ウェブプレビュー

```bash
pnpm expo start --web
```

---

## 主要な技術スタック

| 技術 | バージョン | 用途 |
|------|-----------|------|
| React Native | 0.81 | モバイルアプリフレームワーク |
| Expo | 54.0.29 | React Native 開発プラットフォーム |
| TypeScript | 5.9 | 型安全性 |
| Firebase | 最新 | バックエンド・認証・データベース |
| Zustand | 最新 | 状態管理 |
| expo-battery | 最新 | バッテリー監視 |
| Firestore | 最新 | NoSQL データベース |

---

## 機能一覧

### コア機能
- ✅ 匿名認証（Firebase）
- ✅ ステータス変更（4種類）
- ✅ バッテリー残量表示
- ✅ フレンド管理
- ✅ リアルタイムデータ同期
- ✅ ユーザー情報管理

### セキュリティ
- ✅ Firestore セキュリティルール
- ✅ 認証必須
- ✅ データ保護

### オプション機能（実装ガイド提供）
- 🔲 ホーム画面ウィジェット
- 🔲 バックグラウンド処理
- 🔲 プッシュ通知

---

## サポート

問題が発生した場合は、以下を確認してください：

1. **Firebase 設定**
   - API キーが正しいか確認
   - Firestore が有効か確認
   - Authentication が有効か確認

2. **開発環境**
   - Node.js バージョン確認（v18+）
   - pnpm インストール確認
   - Expo CLI インストール確認

3. **ログ確認**
   ```bash
   # 開発サーバーログ
   pnpm expo start
   
   # Firebase ログ
   firebase functions:log
   ```

---

## ライセンス

MIT

---

## 作成日

2025年12月19日

---

## 更新履歴

| 日付 | 内容 |
|------|------|
| 2025-12-19 | プロジェクト完成 |
