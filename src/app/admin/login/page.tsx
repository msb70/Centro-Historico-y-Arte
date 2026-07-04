import { login } from "../actions";

export const metadata = { title: "Acceso interno" };

export default function LoginPage({ searchParams }: { searchParams: { error?: string; next?: string } }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5">
      <div className="w-full max-w-sm border border-line bg-paper-soft p-8">
        <p className="label-caps mb-2">CHAC·VZLA</p>
        <h1 className="font-display text-2xl font-medium">Acceso interno</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Panel de administración editorial. Solo personal autorizado.
        </p>
        {searchParams.error && (
          <p className="mt-4 border border-accent bg-accent-wash px-3 py-2 text-sm text-accent-deep">
            Credencial incorrecta.
          </p>
        )}
        <form action={login} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={searchParams.next ?? "/admin"} />
          <input
            type="password"
            name="password"
            placeholder="Contraseña"
            className="input-editorial"
            autoFocus
            required
            aria-label="Contraseña"
          />
          <button className="w-full border border-ink bg-ink py-2.5 text-sm font-medium text-paper hover:bg-accent-deep hover:border-accent-deep">
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
