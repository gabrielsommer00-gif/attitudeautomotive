import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Car,
  Edit3,
  History,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { repository } from '../../services/repository';
import {
  formatBrazilPhone,
  formatCurrencyBRL,
  formatDateTimeBR,
  isValidBrazilPhone,
  isValidEmail,
} from '../../services/validation';
import type { Client, DemoDatabaseState } from '../../types/domain';

interface ClientsModuleProps {
  state: DemoDatabaseState;
  onRefresh: () => void;
}

export function ClientsModule({ state, onRefresh }: ClientsModuleProps) {
  const [search, setSearch] = useState('');
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedHistoryClientId, setSelectedHistoryClientId] = useState<string | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [document, setDocument] = useState('');
  const [notes, setNotes] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(true);

  const openCreateForm = () => {
    setEditingClient(null);
    setName('');
    setWhatsapp('');
    setEmail('');
    setDocument('');
    setNotes('');
    setLgpdConsent(true);
    setError(null);
    setShowForm(true);
  };

  const openEditForm = (client: Client) => {
    setEditingClient(client);
    setName(client.name);
    setWhatsapp(client.whatsapp);
    setEmail(client.email || '');
    setDocument(client.document || '');
    setNotes(client.notes || '');
    setLgpdConsent(client.lgpdConsent);
    setError(null);
    setShowForm(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 3) {
      setError('Informe o nome do cliente (mínimo 3 caracteres).');
      return;
    }
    if (!isValidBrazilPhone(whatsapp)) {
      setError('Informe um telefone/WhatsApp válido com DDD.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('O formato do e-mail informado é inválido.');
      return;
    }

    try {
      repository.upsertClient({
        id: editingClient?.id,
        name: name.trim(),
        whatsapp: whatsapp.trim(),
        email: email.trim() || undefined,
        document: document.trim() || undefined,
        notes: notes.trim() || undefined,
        lgpdConsent,
      });
      setShowForm(false);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar cliente.');
    }
  };

  const handleDelete = (clientId: string) => {
    setError(null);
    try {
      repository.deleteClient(clientId);
      setConfirmDeleteId(null);
      if (selectedHistoryClientId === clientId) {
        setSelectedHistoryClientId(null);
      }
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir cliente.');
      setConfirmDeleteId(null);
    }
  };

  const filteredClients = state.clients.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.whatsapp.toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q)
    );
  });

  const historyClient = state.clients.find((c) => c.id === selectedHistoryClientId);
  const historyVehicles = state.vehicles.filter(
    (v) => v.clientId === selectedHistoryClientId
  );
  const historyQuotes = state.quotes.filter(
    (q) => q.clientId === selectedHistoryClientId
  );
  const historyOrders = state.workOrders.filter(
    (w) => w.clientId === selectedHistoryClientId
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
            Gestão de Clientes
          </h2>
          <p className="text-sm text-[#A9B2BD] mt-1">
            Cadastro, edição, proteção LGPD e consulta de histórico completo.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar cliente</span>
        </button>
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

      {/* Barra de busca */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#9BA3AE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, WhatsApp ou e-mail..."
          className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
        />
      </div>

      {/* Formulário modal/inline */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#FF6B24]/60 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#343B43] pb-3">
            <h3 className="text-base font-bold text-[#F5F6F7]">
              {editingClient ? 'Editar cliente' : 'Novo cliente'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-[#0A0C0F] flex items-center justify-center text-[#9BA3AE] cursor-pointer"
              aria-label="Fechar formulário"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Nome completo *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                WhatsApp / Telefone *
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(formatBrazilPhone(e.target.value))}
                placeholder="(11) 99999-9999"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                E-mail (opcional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                CPF / CNPJ (opcional)
              </label>
              <input
                type="text"
                value={document}
                onChange={(e) => setDocument(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums focus:outline-none focus:border-[#FF6B24]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
              Observações internas
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#C5CBD3] cursor-pointer">
            <input
              type="checkbox"
              checked={lgpdConsent}
              onChange={(e) => setLgpdConsent(e.target.checked)}
              className="w-4 h-4 accent-[#FF6B24]"
            />
            <span>Cliente ciente do registro de dados para atendimento (LGPD)</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#D5DBE3] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold cursor-pointer"
            >
              Salvar cliente
            </button>
          </div>
        </form>
      )}

      {/* Lista e painel de histórico */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            historyClient ? 'lg:col-span-7' : 'lg:col-span-12'
          } rounded-xl bg-[#171B20] border border-[#343B43] overflow-hidden`}
        >
          {filteredClients.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-[#9BA3AE]">
                Nenhum cliente encontrado para o filtro atual.
              </p>
              <button
                type="button"
                onClick={openCreateForm}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs font-semibold text-[#FF6B24] cursor-pointer"
              >
                Cadastrar primeiro cliente
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#343B43]/70">
              {filteredClients.map((client) => {
                const vehicleCount = state.vehicles.filter(
                  (v) => v.clientId === client.id
                ).length;
                const isSelected = selectedHistoryClientId === client.id;

                return (
                  <div
                    key={client.id}
                    className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      isSelected ? 'bg-[#0A0C0F]/80' : 'hover:bg-[#0A0C0F]/40'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#F5F6F7] truncate">
                          {client.name}
                        </h3>
                        {client.isDemoExample && (
                          <span className="text-[11px] font-mono text-[#FF6B24]">
                            · Exemplo Demo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#B4BCC6] tabular-nums">
                        {client.whatsapp}
                        {client.email ? ` · ${client.email}` : ''} ·{' '}
                        {vehicleCount} veículo(s)
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedHistoryClientId(isSelected ? null : client.id)
                        }
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-medium text-[#D5DBE3] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5 text-[#FF6B24]" />
                        <span>Histórico</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditForm(client)}
                        aria-label={`Editar ${client.name}`}
                        className="min-h-[38px] min-w-[38px] rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] flex items-center justify-center text-[#D5DBE3] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {confirmDeleteId === client.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(client.id)}
                            className="min-h-[38px] px-2.5 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[38px] px-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs text-[#C5CBD3] cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(client.id)}
                          aria-label={`Excluir ${client.name}`}
                          className="min-h-[38px] min-w-[38px] rounded-lg bg-[#0A0C0F] hover:bg-[#DC2626]/20 border border-[#343B43] flex items-center justify-center text-[#9BA3AE] hover:text-[#FCA5A5] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Painel de histórico do cliente */}
        {historyClient && (
          <div className="lg:col-span-5 p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#343B43] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#FF6B24]">
                  Histórico do cliente
                </p>
                <h3 className="text-base font-bold text-[#F5F6F7] mt-0.5">
                  {historyClient.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHistoryClientId(null)}
                className="min-h-[34px] min-w-[34px] rounded-lg hover:bg-[#0A0C0F] flex items-center justify-center text-[#9BA3AE] cursor-pointer"
                aria-label="Fechar histórico"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9BA3AE] uppercase tracking-[0.05em]">
                Veículos vinculados ({historyVehicles.length})
              </p>
              {historyVehicles.length === 0 ? (
                <p className="text-xs text-[#9BA3AE]">Nenhum veículo cadastrado.</p>
              ) : (
                <div className="space-y-2">
                  {historyVehicles.map((v) => (
                    <div
                      key={v.id}
                      className="p-3 rounded-lg bg-[#0A0C0F] border border-[#343B43] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-[#F5F6F7] flex items-center gap-2">
                        <Car className="w-3.5 h-3.5 text-[#FF6B24]" />
                        {v.brand} {v.model} ({v.year})
                      </span>
                      <span className="font-mono text-[#D5DBE3]">{v.plate}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9BA3AE] uppercase tracking-[0.05em]">
                Orçamentos ({historyQuotes.length})
              </p>
              {historyQuotes.length === 0 ? (
                <p className="text-xs text-[#9BA3AE]">Nenhum orçamento registrado.</p>
              ) : (
                <div className="space-y-2">
                  {historyQuotes.map((q) => (
                    <div
                      key={q.id}
                      className="p-3 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[#D5DBE3]">{q.code}</span>
                        <span className="font-semibold text-[#FF6B24]">{q.status}</span>
                      </div>
                      <div className="flex items-center justify-between text-[#A9B2BD]">
                        <span>{formatDateTimeBR(q.createdAt)}</span>
                        <span className="font-mono font-semibold text-[#F5F6F7] tabular-nums">
                          {formatCurrencyBRL(q.totalAmount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9BA3AE] uppercase tracking-[0.05em]">
                Ordens de Serviço ({historyOrders.length})
              </p>
              {historyOrders.length === 0 ? (
                <p className="text-xs text-[#9BA3AE]">Nenhuma ordem de serviço.</p>
              ) : (
                <div className="space-y-2">
                  {historyOrders.map((wo) => (
                    <div
                      key={wo.id}
                      className="p-3 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[#D5DBE3]">
                          {wo.orderNumber}
                        </span>
                        <span className="font-semibold text-[#4ADE80]">{wo.stage}</span>
                      </div>
                      <p className="text-[#C5CBD3]">{wo.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
