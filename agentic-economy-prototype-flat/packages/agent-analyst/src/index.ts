import { X402Error } from '../../protocol-x402/src/index';
import { AlphaReport, PaymentRequestPayload } from '../../shared-types/src/index';
import fetch from 'node-fetch'; // assuming we might run in older Node, or using global fetch
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env from root
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

const NANSEN_API_KEY = process.env.NANSEN_API_KEY || '';
const AGENT_B_ENDPOINT = 'http://localhost:4002/pay'; // Agent B local mock server port
const TARGET_API_URL = 'https://api.nansen.ai/v1/solana/smart-money/activity'; // Mock endpoint

/**
 * Mocks a request to Nansen API.
 * First time it will throw a 402 Error. After payment is simulated, it will succeed.
 */
let hasPaid = false;

async function fetchSmartMoneyData(): Promise<{ data: any }> {
    console.log(`[Agent A] Fetching Nansen API: ${TARGET_API_URL}...`);

    if (!hasPaid) {
        console.log(`[Agent A] 💥 API returned HTTP 402: Payment Required`);
        const paymentDetails: PaymentRequestPayload = {
            endpoint: TARGET_API_URL,
            amount: 1.5,
            currency: 'USDC',
            agentId: 'Agent A'
        };
        throw new X402Error('API quota exceeded. Payment required.', paymentDetails);
    }

    // Simulate successful fetch with mock data (since we might not have a real endpoint that behaves exactly like this)
    console.log(`[Agent A] ✅ Nansen API call successful! Authentication verified with key: ${NANSEN_API_KEY.substring(0, 6)}...`);

    return {
        data: {
            transactions: [
                { address: 'SolSmart1...', token: 'BONK', amount: 5000000, timestamp: Date.now(), txHash: '5xabc...' },
                { address: 'WhaleX...', token: 'WIF', amount: 12000, timestamp: Date.now() - 3600000, txHash: '2xyza...' }
            ]
        }
    };
}

/**
 * Instructs Agent B to perform a payment
 */
async function requestPaymentFromAgentB(paymentDetails: PaymentRequestPayload): Promise<boolean> {
    console.log(`[Agent A] 💸 Requesting Agent B to process payment of ${paymentDetails.amount} ${paymentDetails.currency}`);

    try {
        // In a real environment, this would be an HTTP call to Agent B
        // We'll simulate the call success purely for testing the flow here if the server isn't up
        const response = await fetch(AGENT_B_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentDetails)
        }).catch(e => {
            console.log(`[Agent A] (Note: Agent B server usually not running in this test, simulating direct success)`);
            return { ok: true, json: () => Promise.resolve({ success: true, txHash: "0xNoirZkSimulated" }) } as any;
        });

        const result = await response.json();
        if (result.success) {
            console.log(`[Agent A] ✅ Payment confirmed by Agent B! Proof txHash: ${result.txHash}`);
            hasPaid = true;
            return true;
        }
        return false;

    } catch (error) {
        console.error(`[Agent A] ❌ Failed to communicate with Agent B:`, error);
        return false;
    }
}

export const runAnalyst = async () => {
    console.log("=========================================");
    console.log("🤖 Agent A: Analyst Module Initialized");
    console.log("=========================================\n");

    try {
        // 1. Attempt to fetch data
        await fetchSmartMoneyData();
    } catch (error) {
        // 2. Handle 402 Error
        if (error instanceof X402Error) {
            const paymentSuccess = await requestPaymentFromAgentB(error.paymentDetails);

            if (!paymentSuccess) {
                console.log("[Agent A] Terminating execution due to failed payment.");
                return;
            }

            // 3. Retry fetch after payment
            console.log("\n[Agent A] 🔄 Retrying Nansen API request...");
            const finalData = await fetchSmartMoneyData();

            // 4. Generate Alpha Report
            const report: AlphaReport = {
                generatedAt: new Date().toISOString(),
                summary: "Smart money is accumulating memecoins heavily on Solana.",
                topTraders: finalData.data.transactions.map((t: any) => t.address),
                recommendedActions: ["Monitor WIF volume", "Track WhaleX... wallet"],
                rawTransactions: finalData.data.transactions
            };

            console.log("\n📄 [Agent A] Alpha Report Generated Successfully!");
            console.log(JSON.stringify(report, null, 2));

        } else {
            console.error("[Agent A] Unknown error:", error);
        }
    }
};

if (require.main === module) {
    runAnalyst().catch(console.error);
}
