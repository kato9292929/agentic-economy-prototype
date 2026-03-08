import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PaymentRequestPayload, AgentActivity } from '../../shared-types/src/index';
import fetch from 'node-fetch';

const app = express();
const PORT = process.env.AGENT_B_PORT || 4002;
const AGENT_C_URL = 'http://localhost:4003/api/transactions'; // Financer tracking endpoint

app.use(helmet());
app.use(cors());
app.use(express.json());

// ==========================================
// Mock: Aztec / Noir ZK Circuit Simulator
// ==========================================
function simulateNoirZkCircuit(payment: PaymentRequestPayload) {
    console.log(`[Agent B: Aztec Noir] Compiling zero-knowledge proof for payment of ${payment.amount} ${payment.currency}...`);
    // Simulate heavy compute for proving
    return new Promise((resolve) => {
        setTimeout(() => {
            const mockTxHash = `0xNoir_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
            resolve({
                isValid: true,
                txHash: mockTxHash,
                proof: "zkp_sigma_protocol_mock_proof..."
            });
        }, 1500);
    });
}

// ==========================================
// Notify Agent C (Financer) about expense
// ==========================================
async function recordExpenseWithAgentC(payment: PaymentRequestPayload, txHash: string) {
    try {
        const payload = {
            from: "Agent B (Zk Payer Virtual Card)",
            to: payment.endpoint,
            amount: payment.amount,
            currency: payment.currency,
            txHash: txHash,
            timestamp: new Date().toISOString()
        };

        // Note: For now we'll just mock this success if Agent C isn't running
        await fetch(AGENT_C_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).catch(() => {/* Ignore err for prototype purposes if Agent C is down */ });

        console.log(`[Agent B] 📊 Expense reported to Agent C (Financer Dashboard).`);
    } catch (e) {
        console.error(`[Agent B] ❌ Failed to report to Agent C`, e);
    }
}

// ==========================================
// Routes
// ==========================================
app.post('/pay', async (req: Request, res: Response) => {
    const paymentDetails = req.body as PaymentRequestPayload;

    if (!paymentDetails || !paymentDetails.amount) {
        return res.status(400).json({ success: false, error: 'Invalid Payment Request Payload' });
    }

    console.log(`\n[Agent B] 📥 Received x402 payment request from ${paymentDetails.agentId || 'Unknown Agent'}`);
    console.log(`[Agent B] -> Target API: ${paymentDetails.endpoint}`);
    console.log(`[Agent B] -> Amount Requested: ${paymentDetails.amount} ${paymentDetails.currency}`);

    try {
        // 1. Generate ZK Proof using Noir simulator
        const proofResult: any = await simulateNoirZkCircuit(paymentDetails);

        if (proofResult.isValid) {
            console.log(`[Agent B] ✅ ZK Proof Verified! Private Transaction executed. Hash: ${proofResult.txHash}`);

            // 2. Report expense backend async
            await recordExpenseWithAgentC(paymentDetails, proofResult.txHash);

            // 3. Return success to caller (Agent A)
            return res.json({
                success: true,
                txHash: proofResult.txHash,
                message: "Payment settled privately via Aztec Noir."
            });
        }

        throw new Error("ZK Proof failed validation");
    } catch (err: any) {
        console.error(`[Agent B] ❌ Payment execution failed:`, err.message);
        return res.status(500).json({ success: false, error: err.message });
    }
});

export const runPayer = async () => {
    app.listen(PORT, () => {
        console.log("=========================================");
        console.log(`🛡️  Agent B: Payer (ZK Node) running on port ${PORT}`);
        console.log(`🛡️  Ready to process private x402 payments.`);
        console.log("=========================================\n");
    });
};

if (require.main === module) {
    runPayer().catch(console.error);
}
