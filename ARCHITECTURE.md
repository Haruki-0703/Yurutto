# Yurutto アーキテクチャ設計

## 概要

Yuruttoはバッテリー残量共有アプリで、React Native (Expo) + Firebase + tRPC + Drizzleの技術スタックを使用しています。

## アーキテクチャ図

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Native  │    │     tRPC        │    │   Firebase       │
│   (Expo)        │◄──►│   Server        │◄──►│   Firestore      │
│                 │    │   (Express)     │    │   Functions      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Zustand       │    │   Drizzle ORM   │    │   MySQL         │
│   Store         │    │                 │    │   (PlanetScale) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## コンポーネント構成

### Frontend (React Native + Expo)

#### Pages (app/)
- `index.tsx` - ホーム画面（ステータス変更、バッテリー表示）
- `friends.tsx` - フレンドリスト画面
- `settings.tsx` - 設定画面（プロフィール編集）

#### Components
- `ThemedText` / `ThemedView` - テーマ対応コンポーネント
- `HapticTab` - 触覚フィードバック付きタブ

#### Hooks
- `useFirebaseAuth` - Firebase認証
- `useBatteryMonitor` - バッテリー監視
- `useUserStore` - ユーザー状態管理

#### Services
- `repositories/` - データアクセス層
  - `user.repository.ts` - ユーザー操作
  - `friend.repository.ts` - フレンド操作
- `services/` - ビジネスロジック
  - `battery.service.ts` - バッテリー処理

### Backend (Node.js + Express + tRPC)

#### API Routes (server/routers.ts)
- `auth.logout` - ログアウト
- `user.*` - ユーザー関連
- `friend.*` - フレンド関連

#### Core (server/_core/)
- `context.ts` - tRPCコンテキスト
- `cookies.ts` - セッション管理
- `sdk.ts` - Firebase SDKラッパー
- `trpc.ts` - tRPC設定

### Database (Drizzle + MySQL)

#### Schema (drizzle/schema.ts)
```typescript
export const users = table("users", {
  id: int().primaryKey().autoincrement(),
  openId: varchar({ length: 255 }).unique(),
  email: varchar({ length: 255 }),
  name: varchar({ length: 255 }),
  loginMethod: varchar({ length: 50 }),
  role: varchar({ length: 50 }),
  createdAt: timestamp(),
  updatedAt: timestamp(),
  lastSignedIn: timestamp(),
});

export const userProfiles = table("user_profiles", {
  userId: int().references(() => users.id),
  displayName: varchar({ length: 255 }),
  status: varchar({ length: 50 }),
  batteryLevel: int(),
  isCharging: boolean(),
  fcmToken: varchar({ length: 255 }),
});
```

### Firebase Integration

#### Authentication
- 匿名ログイン
- 自動ユーザー作成

#### Firestore
- リアルタイムリスナー
- セキュリティルール (firestore.rules)

#### Cloud Functions
- バッテリー低下通知
- フレンド追加通知

## データフロー

### バッテリー共有フロー

1. Expo Battery APIでバッテリー状態監視
2. 変化時にFirestore更新
3. Cloud Functionsトリガー
4. フレンド全員にFCM通知

### ステータス共有フロー

1. UIでステータス変更
2. Zustand store更新
3. Firestore同期
4. フレンドにリアルタイム反映

## セキュリティ

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ユーザー認証必須
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    // フレンド関係チェック
    match /users/{userId}/friends/{friendId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### APIセキュリティ

- tRPCミドルウェアで認証チェック
- セッションCookie管理
- CORS設定

## デプロイメント

### Frontend
- EAS Build (iOS/Android)
- Expo OTA更新

### Backend
- Firebase Cloud Functions
- PlanetScale (MySQL)

### CI/CD
- GitHub Actions
- 自動テスト + ビルド

## パフォーマンス最適化

- React QueryによるAPIキャッシュ
- Firestoreリアルタイムリスナー
- バッテリー監視の効率化
- 画像最適化 (Expo Image)

## テスト戦略

- Unitテスト: Vitest
- Integrationテスト: tRPC API
- E2Eテスト: Detox (予定)

## スケーラビリティ

- サーバーレスアーキテクチャ
- データベース水平スケーリング
- CDN活用 (Expo Assets)

## 監視・運用

- Firebase Crashlytics
- Cloud Logging
- Performance Monitoring