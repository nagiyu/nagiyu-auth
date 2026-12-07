---
name: exploratory-test
description: Auth の探索的テストの、サービスに固有の部分。探索的テストの Issue を進めるとき、Auth をローカルで起動してブラウザで探索するとき、探索担当のサブエージェントに Auth の起動の手順と勘所を渡すときに使う。探索担当に渡すパス、起動の手順と勘所を持つ。
---

# 探索的テスト (Auth)

進め方の指針 (準備、探索担当の回し方、後片付け、起票の進め方、探索担当への共通の指示) は、nagiyu-platform の [`exploratory-test`](https://github.com/nagiyu/nagiyu-platform/blob/develop/.claude/skills/exploratory-test/SKILL.md) スキルにある。nagiyu-platform を `add_repo` で足し (読み取りだけでよい)、develop ブランチのそのスキルを読んで進める。このスキルは、指針の言う「サービスのスキル」にあたる。

記号の意味は次のとおり。

- `<ROOT>`: リポジトリルート
- `<W>`: web に割り当てたポート

## 探索担当に渡すパス

| 記号 | 値 |
|---|---|
| `<web ディレクトリ>` | `<ROOT>/web` |
| `<docs ディレクトリ>` | `<ROOT>/docs` |
| `<CI ワークフロー>` | `<ROOT>/.github/workflows/check.yml` |

## 起動の手順

起動の形は、指針の共通の指示の「起動手順」の手順 3 を基本にし、ここでは「事前のビルド」と「`.env.test` に足す環境変数」だけを書く。足した環境変数は `.env.test` の値より優先される。

事前のビルド: `npm run build --workspace=@nagiyu/auth-core`

`.env.test` に足す: `USE_IN_MEMORY_DB=true`、`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (ダミー)、`NEXTAUTH_URL` と `AUTH_URL` (どちらも `http://localhost:<W>`)。

## 勘所

- ユーザーを seed する手段が無い (OAuth の signIn コールバックでしか作られない)。一覧と編集の UI は `page.route('**/api/users?*')` などでモックし、実 API は権限、検証、404 の確認に使う。
- 「Google でサインイン」は、`accounts.google.com` を route で止めれば、遷移先と `authjs.callback-url` の Set-Cookie を観察できる。`next dev` では `__Host-` や `__Secure-` 付きの Cookie がブラウザに保存されない (Secure が付かない) ので、Set-Cookie ヘッダで確かめる。
- 編集画面のチェックボックスの name は `exact: true` で指定する (`admin` が `stock-admin` にも部分一致する)。
- 課金 (Stripe) は環境変数が無いと無効で、`/plans` は「準備中です」だけになる。プランの各状態はローカルでは探索できない。
- サインアウトの実行と `/refresh` の更新は、`next dev` では CSRF の Cookie が保存されず、MissingCSRF で失敗する。ローカルでは確かめられない。

### 勘所の足し方

探索担当が返す「このサービスを探索するときの勘所」のうち、次回の手戻りを減らすものを、この節に足す。コードや既存の E2E を読めば分かることは足さない。足すときは、探索的テストの Issue の対応として、このファイルを変える Draft の PR を出す。
