#!/bin/bash

export AGENT_C_PORT=4003
export AGENT_B_PORT=4002

echo "========================================="
echo "🚀 Agentic Economy Prototype Initializer"
echo "========================================="

# Helper function to install dependencies
install_deps() {
    local dir=$1
    echo "📦 Installing dependencies in $dir..."
    cd $dir
    # Remove workspace references for npm compatibility if pnpm is not used
    if command -v npm &> /dev/null && ! command -v pnpm &> /dev/null; then
        sed -i '' 's/"workspace:\*"/"*"/g' package.json 2>/dev/null || true
        npm install --no-fund --no-audit
    else
        pnpm install
    fi
    cd - > /dev/null
}

echo "Step 1: Installing dependencies across all modules..."
install_deps "packages/shared-types"
install_deps "packages/protocol-x402"
install_deps "packages/agent-payer"
install_deps "packages/agent-financer"
install_deps "packages/agent-analyst"
install_deps "apps/financer-dashboard"

echo "\n========================================="
echo "✅ Setup Complete. Starting the Mock Demo."
echo "========================================="

# 2. Start Agent C (Financer Backend)
echo "🏦 Starting Agent C (Financer Backend) on port $AGENT_C_PORT..."
cd packages/agent-financer
npx ts-node src/index.ts &
AGENT_C_PID=$!
cd ../..
sleep 2

# 3. Start Agent B (Payer ZK Sim)
echo "🛡️ Starting Agent B (Payer ZK Simulator) on port $AGENT_B_PORT..."
cd packages/agent-payer
npx ts-node src/index.ts &
AGENT_B_PID=$!
cd ../..
sleep 2

# 4. Run Agent A (Analyst)
echo "\n🤖 Running Agent A (Analyst to trigger x402 flow)..."
cd packages/agent-analyst
npx ts-node src/index.ts
cd ../..

echo "\n✅ Agent workflow complete! Backend servers are keep running."

echo "---------------------------------------------------"
echo "📊 Please start the Dashboard UI in another terminal:"
echo "cd apps/financer-dashboard && npm run dev"
echo "Then open: http://localhost:3000"
echo "---------------------------------------------------"

echo "Press Ctrl+C to stop the backend servers."
# Keep alive
wait $AGENT_B_PID $AGENT_C_PID
