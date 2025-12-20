# Yurutto (ゆるっと)

「Yurutto」は、親しい友人同士でスマートフォンのバッテリー残量を共有するモバイルアプリケーションです。相手のバッテリーが少なくなると思いやりの通知が届き、ゆるやかな繋がりを育みます。

## ✨ 主な機能

- **匿名認証**: アプリ初回起動時に自動でユーザー登録が完了します。
- **ステータス共有**: 「集中」「休憩中」など4種類のステータスをフレンドとリアルタイムに共有できます。
- **バッテリー残量共有**: スマートフォンのバッテリー残量や充電状況を自動で共有します。
- **フレンドシステム**: ユーザーIDを使って簡単にフレンドを追加できます。
- **プロフィール**: ユーザーIDのコピーや表示名の変更が可能です。
- **プッシュ通知**: フレンドのバッテリー残量が10%未満になると、Cloud Functionsから自動でプッシュ通知が送信されます。

## 🛠️ 技術スタック

- **フレームワーク**: React Native, Expo
- **バックエンド / API**: Node.js, Express, tRPC
- **データベース**: Firebase (Firestore, Authentication), PlanetScale (via Drizzle)
- **ORM**: Drizzle ORM
- **言語**: TypeScript
- **状態管理**: Zustand
- **パッケージ管理**: pnpm

## 🚀 セットアップと実行方法

1.  **リポジトリをクローン**:
    ```bash
    git clone https://github.com/Haruki-0703/Yurutto.git
    cd Yurutto
    ```

2.  **依存関係をインストール**:
    ```bash
    pnpm install
    ```

3.  **環境変数を設定**:
    プロジェクトルートに `.env` ファイルを作成し、Firebaseやデータベース接続情報などを設定します。

    ```env
    # Firebase (example)
    EXPO_PUBLIC_FIREBASE_API_KEY=...
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
    EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
    EXPO_PUBLIC_FIREBASE_APP_ID=...

    # Database (example)
    DATABASE_HOST=...
    DATABASE_USERNAME=...
    DATABASE_PASSWORD=...
    ```

4.  **データベースをマイグレーション**:
    ```bash
    pnpm db:push
    ```

5.  **開発サーバーを起動**:
    以下のコマンドで、Expo Metro Bundlerとバックエンドサーバーが同時に起動します。
    ```bash
    pnpm dev
    ```

6.  **アプリを起動**:
    -   Webブラウザで `w` を押して起動します。
    -   Expo GoアプリがインストールされたスマートフォンでQRコードをスキャンして起動します。
