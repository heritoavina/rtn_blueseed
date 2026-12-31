// Seul point d'accès HTTP : la session voyage dans un cookie HttpOnly posé par le serveur.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

let leaving = false;

export async function api<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      ...(signal ? { signal } : {}),
      ...(body === undefined
        ? {}
        : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0, 'Serveur injoignable. Vérifiez la connexion.');
  }
  // Session expirée ou compte désactivé : retour à la connexion.
  if (response.status === 401 && path !== '/auth/login' && path !== '/auth/me') {
    // Plusieurs requêtes peuvent être refusées ensemble : un seul rechargement.
    if (!leaving) {
      leaving = true;
      window.history.replaceState(null, '', '#/login');
      window.location.reload();
    }
  }
  if (!response.ok) {
    const { message } = (await response.json().catch(() => ({}))) as { message?: string };
    throw new ApiError(response.status, message ?? `Erreur du serveur (${response.status}).`);
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
