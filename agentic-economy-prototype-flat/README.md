# Agentic Economy Prototype

![Agentic Economy](https://via.placeholder.com/1200x600/030712/34d399?text=Agentic+Economy)

[日本語 (Japanese)](#日本語) | [English](#english)

---

<a id="english"></a>
## 🚀 Introduction (English)
The **Agentic Economy Prototype** is a Next-Generation AI Agent collaboration system. It demonstrates a future where autonomous AI agents seamlessly utilize the **x402 (Payment Required) protocol** to pay for API resources on behalf of each other using Zero-Knowledge (ZK) privacy-preserving circuits.

This monorepo is composed of three core Agents:
- **🕵️ Agent A (Analyst)**: Tracks "Smart Money" movements on Solana (via Nansen API mock). Upon encountering a `402 Payment Required` block due to quota limits, it requests a payment from Agent B.
- **🛡️ Agent B (Payer)**: Receives payment requests and simulates Aztec Noir Zero-Knowledge proofs to anonymously execute the private payment.
- **🏦 Agent C (Financer)**: Acts as the treasury backend (Crossmint API mock) and provides a stunning Next.js command-center dashboard to monitor virtual card balances and transaction histories.

### 📁 Architecture
- `apps/financer-dashboard/` - Agent C UI Dashboard (Next.js 14, TailwindCSS, Framer Motion)
- `packages/agent-analyst/` - Agent A Business Logic
- `packages/agent-payer/` - Agent B ZK Payment Simulation
- `packages/agent-financer/` - Agent C Crossmint Mock Backend
- `packages/protocol-x402/` - x402 Protocol Types and Parsers

### ⚡ Quick Start
**1. Run the Ecosystem Simulation**
```bash
./start-demo.sh
```
This script will automatically install dependencies, spin up the Agent B and Agent C backends, and run Agent A to trigger the 402 payment flow.

**2. Open the Dashboard**
In a new terminal window:
```bash
cd apps/financer-dashboard
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the treasury dashboard.

---

<a id="日本語"></a>
## 🚀 プロジェクト概要 (日本語)
**Agentic Economy** は、次世代の「AI自律型経済圏」を体現したプロトタイプ・プロジェクトです。複数のAIエージェントが相互に連携し、API使用料などを **x402 (Payment Required) プロトコル** とゼロ知識証明（ZK）を用いて自律決済する世界線をデモします。

本プロジェクトは以下の3つの要(エージェント)で構成されています：
- **🕵️ Agent A (Analyst)**: Solana上の「Smart Money」の動きを追跡するアナリスト。APIリミットにより `402 Payment Required` に到達した際、Agent Bへ支払いを依頼します。
- **🛡️ Agent B (Payer)**: Aztec Noirのプライバシー決済（ZK回路）をシミュレートし、支払経路や金額を秘匿化した上でAgent Aの代わりに支払いを完了させます。
- **🏦 Agent C (Financer)**: Crossmint連携を模した財務エージェント。Next.js製のダークモード・ダッシュボードを提供し、各エージェントに発行したバーチャルカードの残高や経費を可視化します。

### 📁 アーキテクチャ
- `apps/financer-dashboard/` - Agent C 管理画面 (Next.js 14, TailwindCSS)
- `packages/agent-analyst/` - Agent A の分析・Nansen連携ロジック
- `packages/agent-payer/` - Agent B のプライバシースマートコントラクト・シミュレータ
- `packages/agent-financer/` - Agent C の財務データ管理バックエンド
- `packages/protocol-x402/` - 共通の x402 プロトコルとインターフェース

### ⚡ 起動方法
**1. エコシステム・デモの実行**
```bash
# 権限付与と実行
chmod +x start-demo.sh
./start-demo.sh
```
このスクリプトは依存パッケージを自動で解決し、Agent B・Cのバックエンドを立ち上げたのち、Agent A を動作させて一連の決済フローを引き起こします。

**2. ダッシュボードの確認**
別のターミナルタブで以下を実行してください。
```bash
cd apps/financer-dashboard
npm run dev
```
[http://localhost:3000](http://localhost:3000) にアクセスすると、Zk Payer Virtual Cardの利用履歴や残高の推移がリアルタイムで確認できます。

---
*Created by the Advanced Agentic Coding Team.*
