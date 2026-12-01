import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  KeyRound,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { changeAdminPassword } from '../../services/authClient';
import { getIntegrationStatuses } from '../../services/providers';
import { repository } from '../../services/repository';
import {
  formatBrazilPhone,
  isValidEmail,
  onlyDigits,
  sanitizeExternalUrl,
} from '../../services/validation';
import type { DemoDatabaseState } from '../../types/domain';

interface SettingsModuleProps {
  state: DemoDatabaseState;
  authToken: string;
  onRefresh: () => void;
}

export function SettingsModule({
  state,
  authToken,
  onRefresh,
}: SettingsModuleProps) {
  const [officialLogoUrl, setOfficialLogoUrl] = useState(
    state.settings.officialLogoUrl
  );
  const [whatsappNumber, setWhatsappNumber] = useState(state.settings.whatsappNumber);
  const [displayPhone, setDisplayPhone] = useState(state.settings.displayPhone);
  const [contactEmail, setContactEmail] = useState(state.settings.contactEmail);
  const [openingHours, setOpeningHours] = useState(state.settings.openingHours);
  const [quoteTermsNote, setQuoteTermsNote] = useState(state.settings.quoteTermsNote);

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);
  const [confirmClearData, setConfirmClearData] = useState(false);

  const integrationList = getIntegrationStatuses(state.settings);

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveMessage(null);

    if (officialLogoUrl.trim()) {
      const isDataUrl = officialLogoUrl.startsWith('data:image/');
      const validHttp = sanitizeExternalUrl(officialLogoUrl);
      if (!isDataUrl && !validHttp) {
        setError('Informe uma URL HTTP/HTTPS válida para o logotipo oficial.');
        return;
      }
    }

    if (!isValidEmail(contactEmail)) {
      setError('O e-mail comercial informado não é válido.');
      return;
    }

    repository.updateSettings({
      officialLogoUrl: officialLogoUrl.trim(),
      whatsappNumber: onlyDigits(whatsappNumber),
      displayPhone: displayPhone.trim(),
      contactEmail: contactEmail.trim(),
      openingHours: openingHours.trim(),
      quoteTermsNote: quoteTermsNote.trim(),
    });
    onRefresh();
    setSaveMessage('Configurações atualizadas e refletidas no site comercial.');
  };

  const handleLogoFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 1024 * 1024) {
      setError('Selecione uma imagem válida (PNG/SVG/JPG) com até 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setOfficialLogoUrl(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setPasswordFeedback(null);
    try {
      await changeAdminPassword(authToken, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPasswordFeedback('Senha administrativa atualizada no servidor.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar senha.');
    }
  };

  const handleResetDemo = () => {
    repository.resetDemoState();
    onRefresh();
    setSaveMessage('Dados de demonstração restaurados para o estado inicial.');
  };

  const handleClearAll = () => {
    repository.clearAllRecordsKeepSettings();
    setConfirmClearData(false);
    onRefresh();
    setSaveMessage('Registros operacionais removidos do armazenamento local.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
          Configurações e Integrações
        </h2>
        <p className="text-sm text-[#A9B2BD] mt-1">
          Canais oficiais da Attitude Centro Automotivo, logotipo, arquitetura de
          integrações futuras e governança local (LGPD).
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#DC2626]/15 border border-[#DC2626]/50 text-sm text-[#FCA5A5] flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saveMessage && (
        <div
          role="status"
          className="p-3.5 rounded-lg bg-[#22C55E]/15 border border-[#22C55E]/40 text-sm text-[#BBF7D0] flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Formulário de dados da empresa */}
      <form
        onSubmit={handleSaveSettings}
        className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#343B43] space-y-5"
      >
        <h3 className="text-base font-bold text-[#F5F6F7] border-b border-[#343B43] pb-3">
          Dados operacionais e identidade visual
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
              WhatsApp oficial (somente números com DDD, ex.: 11999999999)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(onlyDigits(e.target.value))}
              placeholder="Aguardando definição da empresa"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
              Telefone exibido no site
            </label>
            <input
              type="text"
              value={displayPhone}
              onChange={(e) => setDisplayPhone(formatBrazilPhone(e.target.value))}
              placeholder="(11) ..."
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
              E-mail comercial
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="contato@..."
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
              Horário de funcionamento confirmado
            </label>
            <input
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="Ex.: Seg a Sex 08h às 18h (deixe vazio se não confirmado)"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#D5DBE3]">
            Logotipo oficial (URL ou upload local para substituir o espaço reservado)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={
                officialLogoUrl.startsWith('data:image/')
                  ? '[Imagem carregada localmente]'
                  : officialLogoUrl
              }
              onChange={(e) => setOfficialLogoUrl(e.target.value)}
              placeholder="https://... ou envie um arquivo ao lado"
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
            />
            <label className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] inline-flex items-center justify-center cursor-pointer whitespace-nowrap">
              <span>Carregar arquivo de logo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoFileUpload}
                className="sr-only"
              />
            </label>
            {officialLogoUrl && (
              <button
                type="button"
                onClick={() => setOfficialLogoUrl('')}
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs text-[#FCA5A5] cursor-pointer"
              >
                Remover
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
            Texto padrão de observações nos orçamentos
          </label>
          <textarea
            rows={2}
            value={quoteTermsNote}
            onChange={(e) => setQuoteTermsNote(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Salvar configurações</span>
          </button>
        </div>
      </form>

      {/* Estado transparente de integrações */}
      <div className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4">
        <div className="flex items-center gap-2 border-b border-[#343B43] pb-3">
          <Database className="w-4 h-4 text-[#FF6B24]" />
          <h3 className="text-base font-bold text-[#F5F6F7]">
            Arquitetura e status de integrações
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {integrationList.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-lg bg-[#0A0C0F] border border-[#343B43] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#F5F6F7]">{item.name}</span>
                <span
                  className={`text-xs font-semibold ${
                    item.configured ? 'text-[#4ADE80]' : 'text-[#FBBF24]'
                  }`}
                >
                  {item.configured ? 'Ativo' : 'Não configurado'}
                </span>
              </div>
              <p className="text-xs font-mono text-[#9BA3AE]">{item.providerTarget}</p>
              <p className="text-xs text-[#B4BCC6] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Segurança e base local */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleChangePassword}
          className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[#343B43] pb-3">
            <KeyRound className="w-4 h-4 text-[#FF6B24]" />
            <h3 className="text-base font-bold text-[#F5F6F7]">
              Alterar senha administrativa
            </h3>
          </div>

          {passwordFeedback && (
            <p className="text-xs text-[#4ADE80]">{passwordFeedback}</p>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1">
              Senha atual
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1">
              Nova senha (mín. 8 caracteres)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
            />
          </div>

          <button
            type="submit"
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] cursor-pointer"
          >
            Atualizar senha no servidor
          </button>
        </form>

        <div className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4">
          <h3 className="text-base font-bold text-[#F5F6F7] border-b border-[#343B43] pb-3">
            Manutenção da base demonstrativa local
          </h3>
          <p className="text-xs text-[#B4BCC6] leading-relaxed">
            Os registros abaixo residem apenas no armazenamento local (localStorage)
            deste navegador para fins de demonstração.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FF6B24]" />
              <span>Restaurar exemplos iniciais</span>
            </button>

            {confirmClearData ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="min-h-[42px] px-4 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                >
                  Confirmar limpeza
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearData(false)}
                  className="min-h-[42px] px-3 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs text-[#C5CBD3] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearData(true)}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0C0F] hover:bg-[#DC2626]/20 border border-[#343B43] text-xs font-semibold text-[#FCA5A5] inline-flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar registros locais</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
