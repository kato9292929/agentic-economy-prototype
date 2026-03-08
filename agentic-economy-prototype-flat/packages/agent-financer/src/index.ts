import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
const PORT = process.env.AGENT_C_PORT || 4003;

app.use(helmet());
app.use(cors());
app.use(express.json());

// In-memory data store for the prototype
const financerDb = {
    virtualCards: [
        { id: "vcard_123", agentId: "Agent B", limit: 10.0, balance: 10.0, currency: "USDC", active: true }
    ],
    transactions: [] as any[]
};

// ==========================================
// Crossmint Mock: Virtual Card Info
// ==========================================
app.get('/api/cards', (req: Request, res: Response) => {
    res.json({ success: true, count: financerDb.virtualCards.length, cards: financerDb.virtualCards });
});

// ==========================================
// Log Transaction (Called by Agent B)
// ==========================================
app.post('/api/transactions', (req: Request, res: Response) => {
    const tx = req.body;

    if (!tx || !tx.amount) {
        return res.status(400).json({ success: false, error: 'Invalid transaction data' });
    }

    // Process payment out of Agent B's virtual card
    const card = financerDb.virtualCards.find(c => c.agentId === "Agent B");
    if (card) {
        card.balance -= tx.amount;
    }

    const savedTx = {
        id: `tx_${Date.now()}`,
        ...tx
    };
    financerDb.transactions.push(savedTx);

    console.log(`\n[Agent C: Financer] 💳 New transaction recorded from ${tx.from}`);
    console.log(`[Agent C: Financer] 💳 Amount: ${tx.amount} ${tx.currency}`);
    console.log(`[Agent C: Financer] 💳 New Virtual Card Balance: ${card?.balance} ${card?.currency}`);

    res.json({ success: true, transactionId: savedTx.id });
});

// ==========================================
// Dashboard Data Endpoint
// ==========================================
app.get('/api/dashboard', (req: Request, res: Response) => {
    res.json({
        success: true,
        summary: {
            totalSpent: financerDb.transactions.reduce((acc, tx) => acc + (tx.amount || 0), 0),
            cardsActive: financerDb.virtualCards.filter(c => c.active).length
        },
        cards: financerDb.virtualCards,
        recentTransactions: financerDb.transactions.slice().reverse().slice(0, 10)
    });
});

export const runFinancer = async () => {
    app.listen(PORT, () => {
        console.log("=========================================");
        console.log(`🏦 Agent C: Financer Backend running on port ${PORT}`);
        console.log(`🏦 Managing Agent Virtual Cards. Dashboard API Ready.`);
        console.log("=========================================\n");
    });
};

if (require.main === module) {
    runFinancer().catch(console.error);
}
