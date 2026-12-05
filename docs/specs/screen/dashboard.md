---
sources:
  - web/src/app/page.tsx
  - web/src/app/dashboard/page.tsx
  - web/src/lib/auth/session.ts
sources_hash: c9b88e1596cd58445b7a76f9797394b1772d76bfb28c086522a9895f5e1162a8
---

# ダッシュボード画面

サインインしたあとの着地点。自分のユーザー情報とロールを見せ、プランと管理機能へ案内する。

## 入口

- パスは `/dashboard`。ルート (`/`) は、ここへリダイレクトするだけの画面
- サインイン後の戻り先が決まっていないときの行き先になる ([サインインの経路](../flow/sign-in.md))
- セッションがなければ[サインイン画面](./signin.md)へリダイレクトする

## 表示の条件

- ログインしていれば、権限がなくても開ける
- 「管理機能」のカードは `users:read` を持つ利用者にだけ出す (nagiyu/nagiyu-common の `docs/roles-and-permissions.md`)

## 表示するもの

| 部分 | 内容 |
|---|---|
| ユーザー情報 | 名前、メール、ユーザー ID、ロール |
| プラン | 「プランを見る」 |
| 管理機能 | 「ユーザー管理」 (`users:read` があるとき) |

- ロールは名前の札で並べる。ロールがなければ「なし」。ここに出すのは[セッションのロール](../term/session-roles.md)で、DB の今の値とは限らない
- 開発サーバー (`NODE_ENV` が `development`) のときだけ、セッションの中身を JSON で出す「セッション情報 (デバッグ用)」が付く

## 操作

| 操作 | 結果 |
|---|---|
| プランを見る | [プラン画面](./plans.md)を開く |
| ユーザー管理 | [ユーザー一覧画面](./users.md)を開く |

## 画面の見た目

### 通常表示 (`admin`)

ユーザー管理への案内が出る。

| スマホ | PC |
|---|---|
| ![ダッシュボード画面 通常表示 (`admin`) (スマホ)](../../images/screen/dashboard-default-mobile.png) | ![ダッシュボード画面 通常表示 (`admin`) (PC)](../../images/screen/dashboard-default-desktop.png) |

### ユーザー管理の権限がないとき (`stock-viewer`)

「管理機能」のカードが出ない。

| スマホ | PC |
|---|---|
| ![ダッシュボード画面 ユーザー管理の権限がないとき (`stock-viewer`) (スマホ)](../../images/screen/dashboard-no-admin-menu-mobile.png) | ![ダッシュボード画面 ユーザー管理の権限がないとき (`stock-viewer`) (PC)](../../images/screen/dashboard-no-admin-menu-desktop.png) |


## つながり

```mermaid
flowchart TD
    R["/"] --> D[ダッシュボード画面]
    D --> P[プラン画面]
    D -->|users:read| U[ユーザー一覧画面]
    D -->|セッションなし| S[サインイン画面]
```
