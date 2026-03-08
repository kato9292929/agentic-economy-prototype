# Agentic Economy プロトタイプ: アーキテクチャ及びエージェント役割定義

## 1. 全体ディレクトリ構造 (Monorepo)
本プロトタイプは、複数エージェントの連携とコードベースの共有を効率化するため、モノレポ構成（例: Turborepo / pnpm workspaces 等）を採用します。

```text
agentic-economy-prototype/
├── apps/
│   └── financer-dashboard/   # [UI] Agent C (Financer) のバーチャルカード管理ダッシュボード (Next.js)
├── packages/
│   ├── agent-analyst/        # [Agent A] Solana上のSmart Money監視・レポート生成エンジン
│   ├── agent-payer/          # [Agent B] x402準拠・Noir(Aztec)ベースの秘匿決済シミュレーター
│   ├── agent-financer/       # [Agent C] Crossmint API連携バックエンド・カード発行管理
│   ├── protocol-x402/        # エージェント間通信・支払い要求 (HTTP Status 402) 処理の共通ライブラリ
│   └── shared-types/         # システム全体で共有する型定義・インターフェース
├── docs/                     # 詳細設計やAPIドキュメント
├── GEMINI.md                 # エージェント定義ドキュメント (本書)
├── package.json              # モノレポ設定ルート
└── turbo.json                # ビルドパイプライン設定
```

## 2. 各エージェントの役割と要求仕様

### Agent A: Analyst (分析エージェント)
- **役割**: Solanaエコシステムにおけるデータ分析とインサイトの抽出・提示。
- **主要機能**:
  - Nansen APIを利用した、Solana上の「Smart Money（高勝率トレーダーやクジラ）」のウォレット挙動トラッキング。
  - APIで取得できないデータソースへのブラウザ自動化による補完アクセス。
  - 収集データを集約し、有益な投資インサイトを含む「Alphaレポート」を自動生成。
- **利用想定技術**: Node.js / Python, Nansen API, Playwright/Puppeteer

### Agent B: Payer (決済エージェント)
- **役割**: 他のエージェント（Agent A等）が有料リソースにアクセスする際の、自律的かつプライバシーを保護した支払い代行。
- **主要機能**:
  - **x402 (Payment Required) 標準**への対応: クライアントエージェントがAPI側から要求されるトークン支払いのネゴシエーションと実行を自動化。
  - Aztecのプライバシーツール（Noir言語ベースのZK回路）を使用した、支払い経路・金額を隠蔽する秘匿決済プロトコルのシミュレーション。
- **利用想定技術**: Rust / TypeScript, Noir (Aztec ZK Tooling)

### Agent C: Financer (財務エージェント)
- **役割**: エージェント群が活動するために必要なインフラ・リソースへの支払い手段（バーチャルカード）の動的発行と資金監視。
- **主要機能**:
  - Crossmint APIを用いた、エージェント専用バーチャルカードの発行・利用停止・限度額設定。
  - 各エージェント（Agent A, Agent B等）の経費・ガス代等の利用状況を可視化するダッシュボードの提供。
  - 人間の管理者が承認・監視できるUIとの連携。
- **利用想定技術**: Next.js, Crossmint API

## 3. 連携フローのイメージ (Workflow)
1. **Agent A** がNansen APIから最新データを取得しようとするが、API残高が不足しており `HTTP 402 Payment Required` エラー (x402準拠) が返される。
2. **Agent A** は **Agent B (Payer)** に支払いを依頼する。
3. **Agent B** は支払元資金として、**Agent C (Financer)** が発行したバーチャルカード設定・または専用の暗号資産ウォレットを用いて決済処理を行う。この時、Noirによる秘匿決済回路を介してオンチェーンに支払い証明のみを刻む。
4. 支払証明を受け取った側がリソースを解放し、**Agent A** はデータ取得を再開。Alphaレポートを生成する。
5. この一連の資金消費ログは **Agent C** のダッシュボードに反映される。
