import { PaymentRequestPayload } from '../../shared-types/src/index';

export class X402Error extends Error {
    public paymentRequired: boolean;
    public paymentDetails: PaymentRequestPayload;

    constructor(message: string, details: PaymentRequestPayload) {
        super(message);
        this.name = 'X402Error';
        this.paymentRequired = true;
        this.paymentDetails = details;
    }
}

export const generateX402Header = (request: PaymentRequestPayload) => {
    return `Payment Required: amount=${request.amount}, currency=${request.currency}, target=${request.endpoint}`;
};

export const parseX402Header = (headerString: string): PaymentRequestPayload | null => {
    // Simplified parsing for prototyping
    const isMatch = headerString.startsWith('Payment Required: ');
    if (!isMatch) return null;

    try {
        const parts = headerString.replace('Payment Required: ', '').split(', ');
        const amountPart = parts.find(p => p.startsWith('amount='))?.split('=')[1];
        const currencyPart = parts.find(p => p.startsWith('currency='))?.split('=')[1];
        const targetPart = parts.find(p => p.startsWith('target='))?.split('=')[1];

        if (!amountPart || !currencyPart || !targetPart) return null;

        return {
            amount: parseFloat(amountPart),
            currency: currencyPart,
            endpoint: targetPart,
            agentId: 'Unknown'
        };
    } catch (e) {
        return null;
    }
};
