"""Servicio de procesamiento de pagos.

Servidor HTTP mínimo escrito solo con la librería estándar de Python.

Endpoints:
    GET  /procesar   -> estado del servicio
    POST /procesar   -> recibe {"amount": <monto>} y responde si el pago
                        fue aprobado (80%) o rechazado (20%).

Ejecución:
    python main.py            (puerto 8000 por defecto)
    PORT=9000 python main.py  (puerto configurable)
"""

import json
import os
import random
import uuid
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

APPROVAL_RATE = 0.8
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8000"))


def decide_result(amount: float) -> dict:
    """Simula el procesamiento del pago y devuelve el resultado."""
    approved = random.random() < APPROVAL_RATE

    return {
        "status": "approved" if approved else "rejected",
        "transactionId": uuid.uuid4().hex,
        "amount": amount,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


class PaymentHandler(BaseHTTPRequestHandler):
    server_version = "ServicioPago/1.0"

    def _send_json(self, status: HTTPStatus, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path.rstrip("/") != "/health":
            self._send_json(HTTPStatus.NOT_FOUND, {"message": "Not Found"})
            return

        self._send_json(HTTPStatus.OK, {"status": "ok"})

    def do_POST(self) -> None:
        if self.path.rstrip("/") != "/procesar":
            self._send_json(HTTPStatus.NOT_FOUND, {"message": "Not Found"})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(content_length)
            data = json.loads(raw.decode("utf-8"))
        except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(HTTPStatus.BAD_REQUEST, {"message": "JSON invalido"})
            return

        amount = data.get("amount") if isinstance(data, dict) else None

        if not isinstance(amount, (int, float)) or isinstance(amount, bool):
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"message": "El campo 'amount' debe ser un numero"},
            )
            return

        if amount <= 0:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"message": "El monto debe ser mayor a cero"},
            )
            return

        self._send_json(HTTPStatus.OK, decide_result(float(amount)))

    def log_message(self, format: str, *args) -> None:
        print(f"[servicio-pago] {self.address_string()} - {format % args}")


if __name__ == "__main__":
    httpd = ThreadingHTTPServer((HOST, PORT), PaymentHandler)
    print(f"Servicio de pagos escuchando en http://{HOST}:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServicio detenido.")