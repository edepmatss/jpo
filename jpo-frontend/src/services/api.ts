const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

// classe erreur custom pour garder le code HTTP (ex: 401, 403) + details champs
export class ApiError extends Error {
	status: number;
	details?: Record<string, string>;

	constructor(
		message: string,
		status: number,
		details?: Record<string, string>,
	) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.details = details;
	}
}

// f(x) generique pour tous les appels vers le back + ajout auto du token JWT
export async function apiFetch<T>(
	endpoint: string,
	options: RequestInit = {},
): Promise<T> {
	const token = localStorage.getItem("auth_token");
	const headers: HeadersInit = {
		"Content-Type": "application/json",
		...(token ? { Authorization: `Bearer ${token}` } : {}),
		...options.headers,
	};

	const response = await fetch(`${API_BASE_URL}${endpoint}`, {
		...options,
		headers,
	});

	if (!response.ok) {
		// lecture du JSON d'erreur renvoye par GlobalExceptionHandler
		const errBody = await response.json().catch(() => null);
		const message =
			errBody?.error ||
			errBody?.message ||
			`Erreur API (${response.status}): ${response.statusText}`;
		throw new ApiError(message, response.status, errBody?.details);
	}

	if (response.status === 204) {
		return undefined as T;
	}

	return response.json() as Promise<T>;
}

// return ID anonyme persistant pour comptage anti-doublon des visiteurs uniques
export function getOrCreateVisitorId(): string {
	const key = "jpo_visitor_id";
	let id = localStorage.getItem(key);
	if (!id) {
		id = crypto.randomUUID();
		localStorage.setItem(key, id);
	}
	return id;
}
