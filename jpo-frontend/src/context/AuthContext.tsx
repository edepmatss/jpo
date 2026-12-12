// context auth -> memoire globale user connecte + token + f(x) login/logout
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { getMe } from "../services/authService";
import type { AuthResponse, UserProfile } from "../types/auth";

const TOKEN_KEY = "auth_token";

// contrat des donnees + actions partagees dans toute l'app
interface AuthContextValue {
	user: UserProfile | null;
	token: string | null;
	isLoading: boolean;
	completeLogin: (authResponse: AuthResponse) => void;
	logout: () => void;
	refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// provider global
export function AuthProvider({ children }: { children: ReactNode }) {
	const [token, setToken] = useState<string | null>(() =>
		localStorage.getItem(TOKEN_KEY),
	);
	const [user, setUser] = useState<UserProfile | null>(null);
	// si un token existe deja au chargement -> attend /auth/me avant d'afficher routes privees
	const [isLoading, setIsLoading] = useState<boolean>(() =>
		Boolean(localStorage.getItem(TOKEN_KEY)),
	);

	// recup profil a jour
	const refreshUser = useCallback(async () => {
		const profil = await getMe();
		setUser(profil);
	}, []);

	// au (re)demarrage -> restaure session si un token present
	useEffect(() => {
		const savedToken = localStorage.getItem(TOKEN_KEY);
		if (!savedToken) {
			setIsLoading(false);
			return;
		}

		let annule = false;
		getMe()
			.then((profil) => {
				if (!annule) {
					setUser(profil);
				}
			})
			.catch(() => {
				// token expire ou invalide -> clean session
				if (!annule) {
					localStorage.removeItem(TOKEN_KEY);
					setToken(null);
					setUser(null);
				}
			})
			.finally(() => {
				if (!annule) {
					setIsLoading(false);
				}
			});

		return () => {
			annule = true;
		};
	}, []);

	// finalisation connexion apres validation 2FA -> stocke JWT + profil
	const completeLogin = useCallback((authResponse: AuthResponse) => {
		localStorage.setItem(TOKEN_KEY, authResponse.token);
		setToken(authResponse.token);
		setUser(authResponse.utilisateur);
	}, []);

	// déco -> suppr JWT + reset user
	const logout = useCallback(() => {
		localStorage.removeItem(TOKEN_KEY);
		setToken(null);
		setUser(null);
	}, []);

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				isLoading,
				completeLogin,
				logout,
				refreshUser,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}

// hook pratique pour lire/modifier l'auth depuis n'importe quel composant
export function useAuth(): AuthContextValue {
	const ctx = useContext(AuthContext);
	if (!ctx) {
		throw new Error(
			"useAuth doit être utilisé à l'intérieur d'un <AuthProvider>",
		);
	}
	return ctx;
}
