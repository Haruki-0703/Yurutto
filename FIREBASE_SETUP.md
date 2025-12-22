# Firebase 設定ファイルの配置手順

このドキュメントでは、Yurutto アプリを iOS/Android でビルドするために必要な Firebase 設定ファイルの配置方法を説明します。

## 概要

Yurutto は Firebase Authentication と Firestore を使用しており、ネイティブビルド時に以下の2つの設定ファイルが必要です：

- **iOS:** `GoogleService-Info.plist`
- **Android:** `google-services.json`

## ステップ 1: Firebase プロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/) にアクセス
2. **新しいプロジェクトを作成** をクリック
3. プロジェクト名に「Yurutto」と入力
4. プロジェクトを作成

## ステップ 2: iOS アプリの登録と設定ファイル取得

### 2.1 iOS アプリを Firebase プロジェクトに追加

1. Firebase Console でプロジェクトを開く
2. **プロジェクト設定** → **アプリを追加** をクリック
3. **iOS** を選択
4. 以下の情報を入力：
   - **iOS バンドル ID:** `space.manus.yurutto.t20251219043058`（app.config.ts の `bundleId` から取得）
   - **アプリニックネーム:** Yurutto（任意）
   - **App Store ID:** 空白のままでOK（後で設定可能）

### 2.2 GoogleService-Info.plist をダウンロード

1. Firebase Console で「GoogleService-Info.plist をダウンロード」をクリック
2. ダウンロードしたファイルを **プロジェクトルート** に配置：

```
yurutto/
├── GoogleService-Info.plist  ← ここに配置
├── google-services.json
├── app.config.ts
├── package.json
└── ...
```

### 2.3 app.config.ts で iOS 設定を有効化

`app.config.ts` の iOS セクションで `googleServicesFile` をコメント解除：

```typescript
ios: {
  supportsTablet: true,
  bundleIdentifier: env.iosBundleId,
  googleServicesFile: "./GoogleService-Info.plist",  // ← コメント解除
  infoPlist: {
    UIBackgroundModes: ["audio"],
  },
},
```

## ステップ 3: Android アプリの登録と設定ファイル取得

### 3.1 Android アプリを Firebase プロジェクトに追加

1. Firebase Console でプロジェクトを開く
2. **プロジェクト設定** → **アプリを追加** をクリック
3. **Android** を選択
4. 以下の情報を入力：
   - **Android パッケージ名:** `space.manus.yurutto.t20251219043058`（app.config.ts の `androidPackage` から取得）
   - **アプリニックネーム:** Yurutto（任意）
   - **SHA-1 証明書フィンガープリント:** 空白のままでOK（後で設定可能）

### 3.2 google-services.json をダウンロード

1. Firebase Console で「google-services.json をダウンロード」をクリック
2. ダウンロードしたファイルを **プロジェクトルート** に配置：

```
yurutto/
├── GoogleService-Info.plist
├── google-services.json  ← ここに配置
├── app.config.ts
├── package.json
└── ...
```

### 3.3 app.config.ts で Android 設定を有効化

`app.config.ts` の Android セクションで `googleServicesFile` をコメント解除：

```typescript
android: {
  adaptiveIcon: {
    backgroundColor: "#E6F4FE",
    foregroundImage: "./assets/images/android-icon-foreground.png",
    backgroundImage: "./assets/images/android-icon-background.png",
    monochromeImage: "./assets/images/android-icon-monochrome.png",
  },
  edgeToEdgeEnabled: true,
  predictiveBackGestureEnabled: false,
  package: env.androidPackage,
  googleServicesFile: "./google-services.json",  // ← コメント解除
  permissions: ["POST_NOTIFICATIONS"],
  intentFilters: [
    {
      action: "VIEW",
      autoVerify: true,
      data: [
        {
          scheme: env.scheme,
          host: "*",
        },
      ],
      category: ["BROWSABLE", "DEFAULT"],
    },
  ],
},
```

## ステップ 4: Firebase 機能の有効化

### 4.1 Authentication を有効化

1. Firebase Console で **Authentication** を選択
2. **Sign-in method** タブを開く
3. **Anonymous** を有効化（Yurutto は匿名認証を使用）

### 4.2 Firestore Database を有効化

1. Firebase Console で **Firestore Database** を選択
2. **データベースを作成** をクリック
3. 以下の設定で作成：
   - **ロケーション:** `asia-northeast1`（東京）
   - **セキュリティルール:** 「本番環境モード」を選択

### 4.3 Firestore Security Rules をデプロイ

1. Firestore Database の **ルール** タブを開く
2. `firestore.rules` ファイルの内容をコピー
3. Firebase Console にペーストして **公開** をクリック

## ステップ 5: ビルド準備

### 5.1 ファイルの確認

```bash
cd yurutto
ls -la GoogleService-Info.plist google-services.json
```

両ファイルが表示されることを確認。

### 5.2 app.config.ts の確認

`googleServicesFile` がコメント解除されていることを確認：

```bash
grep -n "googleServicesFile" app.config.ts
```

## ステップ 6: ビルド実行

### iOS ビルド

```bash
pnpm ios
```

または EAS Build を使用：

```bash
eas build --platform ios
```

### Android ビルド

```bash
pnpm android
```

または EAS Build を使用：

```bash
eas build --platform android
```

## トラブルシューティング

### エラー: "GoogleService-Info.plist not found"

**原因:** ファイルがプロジェクトルートに配置されていない

**解決策:**
```bash
# ファイルの位置を確認
ls -la GoogleService-Info.plist

# ファイルが見つからない場合は Firebase Console から再ダウンロード
```

### エラー: "Invalid package name"

**原因:** `google-services.json` のパッケージ名が `app.config.ts` の `androidPackage` と一致していない

**解決策:**
```bash
# google-services.json の packageName を確認
grep "package_name" google-services.json

# app.config.ts の androidPackage と一致していることを確認
grep "androidPackage" app.config.ts
```

### エラー: "Authentication is not enabled"

**原因:** Firebase Console で Anonymous Authentication が有効になっていない

**解決策:**
1. Firebase Console → Authentication → Sign-in method
2. Anonymous を有効化

### エラー: "Firestore permission denied"

**原因:** Firestore Security Rules が正しく設定されていない

**解決策:**
1. `firestore.rules` の内容を Firebase Console にコピー
2. **公開** をクリック

## 環境変数の設定（オプション）

Firebase の API キーなどを環境変数で管理する場合：

```bash
# .env ファイルを作成
cat > .env << EOF
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id_here
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id_here
EOF
```

これらの値は Firebase Console → Project Settings で確認できます。

## 次のステップ

設定が完了したら、以下の作業を進めてください：

1. **ホーム画面ウィジェット実装** - `home_widget` パッケージを統合
2. **バックグラウンド処理実装** - バッテリー監視機能を追加
3. **プッシュ通知設定** - FCM を統合してバッテリー低下通知を実装

---

**参考リンク:**
- [Firebase Console](https://console.firebase.google.com/)
- [Expo + Firebase ドキュメント](https://docs.expo.dev/guides/using-firebase/)
- [React Native Firebase ドキュメント](https://rnfirebase.io/)
