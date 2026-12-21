// Utilidades para invocar route handlers en tests.
import { NextRequest } from "next/server";

export function jsonRequest(url: string, method: string, body?: unknown): NextRequest {
  const init = body === undefined ? { method } : { method, body: JSON.stringify(body) };
  return new NextRequest(new URL(url, "http://localhost"), init);
}

export function rawRequest(url: string, method: string, body: string): NextRequest {
  return new NextRequest(new URL(url, "http://localhost"), { method, body });
}

export function recipeContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

export function stepContext(id: string, stepId: string) {
  return { params: Promise.resolve({ id, stepId }) };
}
