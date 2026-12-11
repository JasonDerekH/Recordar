export type ApiErrorBody = {
  error?: string;
  code?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function request<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError("Could not connect to the Recordar server.", "NETWORK_ERROR", 0);
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (!response.ok) {
    const body = contentType.includes("application/json")
      ? ((await response.json().catch(() => ({}))) as ApiErrorBody)
      : {};
    throw new ApiError(
      body.error ?? "The backend returned an unexpected response.",
      body.code ?? "REQUEST_FAILED",
      response.status,
    );
  }

  if (response.status === 204) return undefined as T;
  if (!contentType.includes("application/json")) {
    throw new ApiError(
      "The backend is not returning JSON. Is FastAPI running on port 8000?",
      "INVALID_API_RESPONSE",
      response.status,
    );
  }

  return response.json();
}
