# Yurutto - バックグラウンド処理実装ガイド

このドキュメントは、Yurutto用のバックグラウンド処理実装ガイドです。

## 概要

バックグラウンド処理により、アプリがバックグラウンドにある場合でも、定期的にバッテリー残量を監視し、Firestore に更新します。

**対応プラットフォーム:**
- iOS 13+ (Background Fetch)
- Android 5.1+ (WorkManager)

---

## セットアップ手順

### 1. 必要なパッケージをインストール

```bash
cd /home/ubuntu/yurutto

# workmanager パッケージをインストール（Android）
pnpm add workmanager

# background_fetch パッケージをインストール（iOS）
pnpm add background_fetch

# battery_plus パッケージは既にインストール済み
```

### 2. iOS バックグラウンド処理実装

#### Step 1: Info.plist を更新

`ios/Runner/Info.plist` に以下を追加：

```xml
<key>UIBackgroundModes</key>
<array>
    <string>fetch</string>
    <string>processing</string>
</array>
```

#### Step 2: AppDelegate を更新

`ios/Runner/GeneratedPluginRegistrant.swift` に以下を追加：

```swift
import background_fetch

@UIApplicationMain
@objc class GeneratedPluginRegistrant: NSObject {
  @objc static func register(with registry: FlutterEngine) {
    // ... 既存のコード ...
    
    // Background Fetch の設定
    BackgroundFetchPlugin.setHeadlessTaskHandler { taskId in
      // バッテリー監視ロジック
      DispatchQueue.global(qos: .background).async {
        // Firestore にバッテリー情報を送信
        print("[BackgroundFetch] Battery update task: \(taskId)")
        BackgroundFetch.finish(taskId)
      }
    }
  }
}
```

### 3. Android バックグラウンド処理実装

#### Step 1: AndroidManifest.xml を更新

`android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

<application>
    <!-- ... 既存のコード ... -->
    
    <receiver
        android:name=".YuruttoBootReceiver"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.BOOT_COMPLETED" />
        </intent-filter>
    </receiver>
</application>
```

#### Step 2: WorkManager タスク実装

`android/app/src/main/kotlin/com/example/yurutto/BatteryUpdateWorker.kt`:

```kotlin
package com.example.yurutto

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters
import android.os.BatteryManager
import android.content.Intent
import android.content.IntentFilter
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.auth.FirebaseAuth

class BatteryUpdateWorker(
    context: Context,
    params: WorkerParameters
) : Worker(context, params) {

    override fun doWork(): Result {
        return try {
            val batteryLevel = getBatteryLevel()
            val isCharging = isDeviceCharging()
            
            // Firebase に更新
            updateBatteryInFirestore(batteryLevel, isCharging)
            
            Result.success()
        } catch (e: Exception) {
            e.printStackTrace()
            Result.retry()
        }
    }

    private fun getBatteryLevel(): Int {
        val ifilter = IntentFilter(Intent.ACTION_BATTERY_CHANGED)
        val batteryStatus = applicationContext.registerReceiver(null, ifilter)
        
        val level = batteryStatus?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
        val scale = batteryStatus?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
        
        return if (level >= 0 && scale > 0) {
            (level * 100) / scale
        } else {
            -1
        }
    }

    private fun isDeviceCharging(): Boolean {
        val ifilter = IntentFilter(Intent.ACTION_BATTERY_CHANGED)
        val batteryStatus = applicationContext.registerReceiver(null, ifilter)
        
        val status = batteryStatus?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
        return status == BatteryManager.BATTERY_STATUS_CHARGING ||
               status == BatteryManager.BATTERY_STATUS_FULL
    }

    private fun updateBatteryInFirestore(batteryLevel: Int, isCharging: Boolean) {
        val auth = FirebaseAuth.getInstance()
        val db = FirebaseFirestore.getInstance()
        
        val uid = auth.currentUser?.uid ?: return
        
        val updates = mapOf(
            "batteryLevel" to batteryLevel,
            "isCharging" to isCharging,
            "lastUpdated" to System.currentTimeMillis()
        )
        
        db.collection("users").document(uid).update(updates)
            .addOnSuccessListener {
                android.util.Log.d("BatteryUpdateWorker", "Battery updated: $batteryLevel%")
            }
            .addOnFailureListener { e ->
                android.util.Log.e("BatteryUpdateWorker", "Failed to update battery", e)
            }
    }
}
```

#### Step 3: BootReceiver 実装

`android/app/src/main/kotlin/com/example/yurutto/YuruttoBootReceiver.kt`:

```kotlin
package com.example.yurutto

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

class YuruttoBootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            scheduleBatteryUpdateWork(context)
        }
    }

    private fun scheduleBatteryUpdateWork(context: Context) {
        val batteryUpdateWork = PeriodicWorkRequestBuilder<BatteryUpdateWorker>(
            15, TimeUnit.MINUTES
        ).build()

        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            "battery_update",
            androidx.work.ExistingPeriodicWorkPolicy.KEEP,
            batteryUpdateWork
        )
    }
}
```

### 4. React Native コード側の実装

`lib/services/background.service.ts`:

```typescript
import { AppState } from 'react-native';
import BackgroundFetch from 'react-native-background-fetch';
import { BatteryService } from './battery.service';
import { UserRepository } from '@/lib/repositories/user.repository';

export class BackgroundService {
  private static isInitialized = false;

  /**
   * バックグラウンド処理を初期化
   */
  static async initialize() {
    if (this.isInitialized) return;

    try {
      // iOS Background Fetch の設定
      if (Platform.OS === 'ios') {
        await BackgroundFetch.configure(
          {
            minimumFetchInterval: 15, // 15分ごと
            stopOnTerminate: false,
            startOnBoot: true,
            enableHeadless: true,
          },
          async (taskId: string) => {
            console.log('[BackgroundFetch] Task started:', taskId);
            await this.updateBatteryInBackground();
            BackgroundFetch.finish(taskId);
          },
          (error: any) => {
            console.error('[BackgroundFetch] Error:', error);
          }
        );
      }

      // Android WorkManager の設定（ネイティブ側で実装）
      // Java/Kotlin コード参照

      this.isInitialized = true;
      console.log('[BackgroundService] Initialized');
    } catch (error) {
      console.error('[BackgroundService] Initialization failed:', error);
    }
  }

  /**
   * バックグラウンドでバッテリー情報を更新
   */
  private static async updateBatteryInBackground() {
    try {
      const batteryLevel = await BatteryService.getBatteryLevel();
      const isCharging = await BatteryService.isCharging();

      // 現在のユーザーを取得
      const auth = getAuth();
      const uid = auth.currentUser?.uid;

      if (!uid) {
        console.log('[BackgroundService] No user logged in');
        return;
      }

      // Firestore を更新
      await UserRepository.updateBatteryStatus(uid, {
        batteryLevel,
        isCharging,
        lastUpdated: Date.now(),
      });

      console.log('[BackgroundService] Battery updated:', batteryLevel);
    } catch (error) {
      console.error('[BackgroundService] Update failed:', error);
    }
  }

  /**
   * バックグラウンド処理を停止
   */
  static async stop() {
    try {
      if (Platform.OS === 'ios') {
        await BackgroundFetch.stop();
      }
      this.isInitialized = false;
      console.log('[BackgroundService] Stopped');
    } catch (error) {
      console.error('[BackgroundService] Stop failed:', error);
    }
  }
}
```

### 5. アプリ起動時に初期化

`app/_layout.tsx` に以下を追加：

```typescript
import { BackgroundService } from '@/lib/services/background.service';

export default function RootLayout() {
  // ... 既存のコード ...

  useEffect(() => {
    // バックグラウンド処理を初期化
    BackgroundService.initialize().catch((error) => {
      console.error('[RootLayout] Failed to initialize background service:', error);
    });

    return () => {
      BackgroundService.stop();
    };
  }, []);

  // ... 既存のコード ...
}
```

---

## 更新頻度の設定

### iOS Background Fetch

- **最小間隔:** 15分（`minimumFetchInterval`）
- **実際の間隔:** システムが決定（15分～数時間）

### Android WorkManager

- **間隔:** 15分（`PeriodicWorkRequestBuilder`）
- **制約:** デバイスが充電中の場合のみ実行（推奨）

---

## トラブルシューティング

### バックグラウンド処理が実行されない

1. **iOS:**
   - Info.plist に `UIBackgroundModes` が設定されているか確認
   - デバイスの設定 → バッテリー → バックグラウンド更新が有効か確認

2. **Android:**
   - `RECEIVE_BOOT_COMPLETED` パーミッションが有効か確認
   - WorkManager が正しく登録されているか確認
   - デバイスの設定 → バッテリー → アプリのバッテリー使用が許可されているか確認

### バッテリー情報が更新されない

- Firestore セキュリティルールで書き込みが許可されているか確認
- Firebase 認証が有効か確認
- ネットワーク接続が有効か確認

### デバイスのバッテリーが急速に消耗する

- 更新頻度を減らす（例：15分 → 30分）
- バックグラウンド処理の実行条件を制限（例：充電中のみ）

---

## 参考資料

- [workmanager パッケージ](https://pub.dev/packages/workmanager)
- [background_fetch パッケージ](https://pub.dev/packages/background_fetch)
- [iOS Background Fetch ドキュメント](https://developer.apple.com/documentation/backgroundtasks)
- [Android WorkManager ドキュメント](https://developer.android.com/topic/libraries/architecture/workmanager)
