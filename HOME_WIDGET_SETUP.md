# Yurutto - ホーム画面ウィジェット実装ガイド

このドキュメントは、Yurutto用のホーム画面ウィジェット実装ガイドです。

## 概要

Yurutto のホーム画面ウィジェットにより、ユーザーはアプリを開かずにホーム画面からフレンドの状態を確認できます。

**対応プラットフォーム:**
- iOS 14+ (WidgetKit)
- Android 12+ (App Widgets)

---

## セットアップ手順

### 1. 必要なパッケージをインストール

```bash
cd /home/ubuntu/yurutto

# home_widget パッケージをインストール
pnpm add home_widget

# iOS の場合、CocoaPods を更新
cd ios
pod install
cd ..
```

### 2. iOS ウィジェット実装

#### Step 1: Xcode でウィジェット拡張を追加

```bash
# Xcode でプロジェクトを開く
open ios/yurutto.xcworkspace

# File → New → Target → Widget Extension を選択
# Product Name: YuruttoWidget
# Team: 自分のチーム
# Bundle Identifier: space.manus.yurutto.widget
```

#### Step 2: WidgetKit コード実装

`ios/YuruttoWidget/YuruttoWidget.swift` に以下を実装：

```swift
import WidgetKit
import SwiftUI
import home_widget

struct YuruttoWidgetEntryView: View {
    var entry: SimpleEntry
    
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Yurutto")
                    .font(.headline)
                    .fontWeight(.bold)
                Spacer()
                Image(systemName: "person.2.fill")
                    .foregroundColor(.blue)
            }
            
            Divider()
            
            // フレンドリスト表示
            if let friendsData = entry.data["friends"] as? [[String: Any]] {
                ForEach(0..<min(3, friendsData.count), id: \.self) { index in
                    let friend = friendsData[index]
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(friend["displayName"] as? String ?? "Unknown")
                                .font(.subheadline)
                                .fontWeight(.semibold)
                            HStack(spacing: 8) {
                                // ステータス表示
                                if let status = friend["status"] as? String {
                                    let emoji = getStatusEmoji(status)
                                    Text(emoji)
                                        .font(.system(size: 14))
                                }
                                // バッテリー表示
                                if let battery = friend["batteryLevel"] as? Int {
                                    HStack(spacing: 2) {
                                        Image(systemName: "battery.50")
                                            .font(.caption2)
                                        Text("\(battery)%")
                                            .font(.caption2)
                                    }
                                    .foregroundColor(battery > 20 ? .green : .orange)
                                }
                            }
                        }
                        Spacer()
                    }
                    .padding(.vertical, 4)
                }
            } else {
                Text("フレンドを追加してください")
                    .font(.caption)
                    .foregroundColor(.gray)
            }
        }
        .padding()
        .background(Color(.systemBackground))
    }
    
    private func getStatusEmoji(_ status: String) -> String {
        switch status {
        case "free": return "😊"
        case "busy": return "😤"
        case "sleeping": return "😴"
        case "focus": return "🧠"
        default: return "❓"
        }
    }
}

struct SimpleEntry: TimelineEntry {
    let date: Date
    let data: [String: Any]
}

struct YuruttoWidgetProvider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry {
        SimpleEntry(date: Date(), data: [:])
    }
    
    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) {
        let data = HomeWidgetPlugin.getData() ?? [:]
        let entry = SimpleEntry(date: Date(), data: data)
        completion(entry)
    }
    
    func getTimeline(in context: Context, completion: @escaping (Timeline<SimpleEntry>) -> ()) {
        let data = HomeWidgetPlugin.getData() ?? [:]
        let entry = SimpleEntry(date: Date(), data: data)
        
        // 15分ごとに更新
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
}

@main
struct YuruttoWidget: Widget {
    let kind: String = "YuruttoWidget"
    
    var body: some WidgetConfiguration {
        StaticConfiguration(
            kind: kind,
            provider: YuruttoWidgetProvider()
        ) { entry in
            YuruttoWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Yurutto")
        .description("フレンドのステータスを表示")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
```

### 3. Android ウィジェット実装

#### Step 1: ウィジェット レイアウトファイル作成

`android/app/src/main/res/layout/widget_layout.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@android:color/white"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/widget_title"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Yurutto"
        android:textSize="18sp"
        android:textStyle="bold" />

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="#CCCCCC"
        android:layout_marginVertical="8dp" />

    <ListView
        android:id="@+id/friends_list"
        android:layout_width="match_parent"
        android:layout_height="wrap_content" />

</LinearLayout>
```

#### Step 2: ウィジェット プロバイダー実装

`android/app/src/main/kotlin/com/example/yurutto/YuruttoWidget.kt`:

```kotlin
package com.example.yurutto

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.baseflow.home_widget.HomeWidgetPlugin

class YuruttoWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    private fun updateAppWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val views = RemoteViews(context.packageName, R.layout.widget_layout)
        
        // ホームウィジェットからデータを取得
        val data = HomeWidgetPlugin.getData(context) ?: emptyMap()
        
        // フレンドデータを表示
        val friends = data["friends"] as? List<Map<String, Any>> ?: emptyList()
        
        // ウィジェットを更新
        appWidgetManager.updateAppWidget(appWidgetId, views)
    }
}
```

#### Step 3: AndroidManifest.xml を更新

`android/app/src/main/AndroidManifest.xml`:

```xml
<receiver
    android:name=".YuruttoWidget"
    android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/widget_info" />
</receiver>
```

### 4. React Native コード側の実装

`lib/services/widget.service.ts`:

```typescript
import { HomeWidget } from 'home_widget';

export class WidgetService {
  /**
   * ウィジェットにデータを送信
   */
  static async updateWidget(data: {
    friends: Array<{
      uid: string;
      displayName: string;
      status: string;
      batteryLevel: number;
      isCharging: boolean;
    }>;
  }) {
    try {
      await HomeWidget.saveWidgetData('friends', JSON.stringify(data.friends));
      await HomeWidget.updateWidget({
        name: 'YuruttoWidget',
        isSandbox: true,
      });
      console.log('[Widget] Data updated successfully');
    } catch (error) {
      console.error('[Widget] Failed to update:', error);
    }
  }

  /**
   * ウィジェットをリフレッシュ
   */
  static async refreshWidget() {
    try {
      await HomeWidget.updateWidget({
        name: 'YuruttoWidget',
      });
      console.log('[Widget] Widget refreshed');
    } catch (error) {
      console.error('[Widget] Failed to refresh:', error);
    }
  }
}
```

### 5. ホーム画面でのウィジェット更新

`lib/store/user.store.ts` に以下を追加：

```typescript
import { WidgetService } from '@/lib/services/widget.service';

// フレンドが更新されたときにウィジェットを更新
export const useUserStore = create((set, get) => ({
  // ... 既存のコード ...
  
  setFriends: (friends: User[]) => {
    set({ friends });
    
    // ウィジェットを更新
    WidgetService.updateWidget({
      friends: friends.map(f => ({
        uid: f.uid,
        displayName: f.displayName,
        status: f.status,
        batteryLevel: f.batteryLevel,
        isCharging: f.isCharging,
      })),
    });
  },
}));
```

---

## トラブルシューティング

### iOS ウィジェットが表示されない

1. ウィジェット拡張がビルドされているか確認
2. ウィジェット拡張のバンドル ID が正しいか確認
3. Xcode で Clean Build Folder を実行

### Android ウィジェットが更新されない

1. `android.permission.CHANGE_CONFIGURATION` パーミッションが有効か確認
2. ウィジェット プロバイダーが正しく登録されているか確認
3. `HomeWidget.updateWidget()` が呼び出されているか確認

### ウィジェットのデータが古い

- ウィジェットの更新頻度を確認（iOS: 15分、Android: 30分）
- バックグラウンド処理が正常に動作しているか確認

---

## 参考資料

- [home_widget パッケージ](https://pub.dev/packages/home_widget)
- [iOS WidgetKit ドキュメント](https://developer.apple.com/documentation/widgetkit)
- [Android App Widgets ドキュメント](https://developer.android.com/guide/topics/appwidgets)
