/**
 * Shared types for Agentic Economy prototype
 */

// General Application Setup
export interface AgentActivity {
    agentId: 'Agent A' | 'Agent B' | 'Agent C';
    action: string;
    status: 'pending' | 'success' | 'failed';
    timestamp: string;
    metadata?: any;
}

// Payment Request specific typed
export interface PaymentRequestPayload {
    endpoint: string;
    amount: number;
    currency: string;
    agentId: string;
}

// Nansen Mock Response Types
export interface SmartMoneyTransaction {
    address: string;
    token: string;
    amount: number;
    timestamp: number;
    txHash: string;
}

export interface AlphaReport {
    generatedAt: string;
    summary: string;
    topTraders: string[];
    recommendedActions: string[];
    rawTransactions?: SmartMoneyTransaction[];
}
