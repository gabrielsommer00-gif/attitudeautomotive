import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import {
  fetchAuthStatus,
  loginAdmin,
  setupInitialAdmin,
  type AuthStatusResponse,
} from '../../services/authClient';
import type { AdminSession } from '../../types/domain';
import { BrandMark } from '../BrandMark';

interface AdminAuthGateProps {
  officialLogoUrl?: string;
  onAuthenticated: (session: AdminSession) => void;
  onBackToPublic: () => void;
}

export function AdminAuthGate({
  officialLogoUrl,
  onAuthenticated,
  onBackToPublic,
}: AdminAuthGateProps) {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAuthStatus(null)
      .then((res) => {
        if (!active) return;
        setStatus(res);
        if (res.claimedEmailHint) {
          setEmail(res.claimedEmailHint);
        }
      })
      .catch(() => {
        if (!active) return;
        setError('Não foi possível conectar ao servidor de autenticação.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setError('Informe um e-mail administrativo válido.');
      return;
    }

    if (status?.requiresInitialSetup) {
      if (password.length < 8) {
        setError('A senha inicial deve ter pelo menos 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('A confirmação de senha não confere.');
        return;
      }
    } else if (!password) {
      setError('Informe sua senha administrativa.');
      return;
    }

    setSubmitting(true);
    try {
      const session = status?.requiresInitialSetup
        ? await setupInitialAdmin(normalizedEmail, password)
        : await loginAdmin(normalizedEmail, password);
      onAuthenticated(session);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao autenticar acesso administrativo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-[#F5F6F7] flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto my-auto space-y-6">
        <div className="flex items-center justify-between">
          <BrandMark officialLogoUrl={officialLogoUrl} compact />
          <button
            type="button"
            onClick={onBackToPublic}
            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#171B20] hover:bg-[#222830] border border-[#343B43] text-xs font-medium text-[#D5DBE3] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao site</span>
          </button>
        </div>

        <div className="p-6 sm:p-8 rounded-xl bg-[#171B20] border border-[#343B43] space-y-6">
          {loading ? (
            <div className="py-10 text-center text-sm text-[#9BA3AE]">
              Verificando acesso administrativo...
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#FF6B24]">
                  {status?.requiresInitialSetup ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                  <span>
                    {status?.requiresInitialSetup
                      ? 'Configuração inicial de acesso'
                      : 'Acesso restrito · Painel Administrativo'}
                  </span>
                </div>
                <h1 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
                  {status?.requiresInitialSetup
                    ? 'Definir credencial administrativa'
                    : 'Entrar no painel operacional'}
                </h1>
                <p className="text-xs sm:text-sm text-[#B4BCC6] leading-relaxed">
                  {status?.requiresInitialSetup
                    ? 'Nenhuma senha administrativa foi configurada no servidor ainda. Defina o e-mail e a senha inicial para proteger os dados operacionais.'
                    : 'Área independente do site comercial. Dados de clientes, veículos e ordens de serviço são acessíveis apenas após validação no servidor.'}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-[#DC2626]/15 border border-[#DC2626]/50 text-xs sm:text-sm text-[#FCA5A5] flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                  >
                    E-mail do operador
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@attitudecentro.com.br"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                  >
                    {status?.requiresInitialSetup ? 'Nova senha (mín. 8 caracteres)' : 'Senha'}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete={
                      status?.requiresInitialSetup ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                  />
                </div>

                {status?.requiresInitialSetup && (
                  <div>
                    <label
                      htmlFor="admin-password-confirm"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      Confirmar senha inicial
                    </label>
                    <input
                      id="admin-password-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] px-5 py-3 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] disabled:opacity-60 text-[#0A0C0F] text-sm font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Validando...'
                    : status?.requiresInitialSetup
                    ? 'Ativar acesso administrativo'
                    : 'Entrar no painel'}
                </button>
              </form>

              <p className="text-[11px] text-[#9BA3AE] leading-relaxed border-t border-[#343B43]/70 pt-4">
                Sessão autenticada em memória com token assinado pelo servidor Express
                (sem armazenamento de credenciais no localStorage). Em produção, definir{' '}
                <code className="font-mono text-[#D5DBE3]">ADMIN_PASSCODE</code> ou
                integrar provedor corporativo.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
