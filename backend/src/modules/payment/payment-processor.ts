import { env } from "../../config/env";
import { PaymentGatewayException } from "../../exceptions/payment-gateway-exception";

interface PaymentResult {
  status: "approved" | "rejected";
  transactionId: string;
}

export class PaymentProcessor {

  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor() {
    this.baseUrl = env.PAYMENT_SERVICE_URL;
    this.timeoutMs = 5000;
  }

  public async process(amount: number): Promise<PaymentResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}/procesar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new PaymentGatewayException("El servicio de pagos respondió con un error");
      }

      const data = await response.json() as Partial<PaymentResult>;

      if (
        (data.status !== "approved" && data.status !== "rejected") ||
        typeof data.transactionId !== "string"
      ) {
        throw new PaymentGatewayException("Respuesta inválida del servicio de pagos");
      }

      return { status: data.status, transactionId: data.transactionId };
    } catch (error) {
      if (error instanceof PaymentGatewayException) {
        throw error;
      }

      throw new PaymentGatewayException("No se pudo conectar con el servicio de pagos");
    } finally {
      clearTimeout(timeout);
    }
  }

}