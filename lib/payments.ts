import { apiFetch } from "./api";

/** Whether the API has Paystack set up. Falls back to false if the API can't be reached. */
export async function fetchPaymentConfig(): Promise<{ paystack: boolean }> {
    try {
        return await apiFetch<{ paystack: boolean }>("/api/payments/config");
    } catch {
        return { paystack: false };
    }
}

/**
 * Starts a Paystack payment for an order and sends the browser to Paystack's secure checkout.
 * Paystack sends the shopper back to /checkout/complete?reference=… when they're done.
 */
export async function startPaystackPayment(orderId: string, token: string) {
    const { authorizationUrl } = await apiFetch<{ authorizationUrl: string; reference: string }>(
        "/api/payments/paystack/initialize",
        { method: "POST", token, body: JSON.stringify({ orderId }) },
    );
    window.location.assign(authorizationUrl);
}
