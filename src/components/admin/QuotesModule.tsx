import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Copy,
  Edit3,
  FilePlus2,
  MessageSquareShare,
  Plus,
  Printer,
  Share2,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { BUSINESS_IDENTITY } from '../../services/catalog';
import { calculateQuoteTotals, repository } from '../../services/repository';
import {
  buildWhatsAppLink,
  formatCurrencyBRL,
  formatDateTimeBR,
} from '../../services/validation';
import type {
  DemoDatabaseState,
  Quote,
  QuoteLineItem,
  QuoteStatus,
} from '../../types/domain';
import { BrandMark } from '../BrandMark';

interface QuotesModuleProps {
  state: DemoDatabaseState;
  operatorEmail: string;
  draftSeed: {
    clientId: string;
    vehicleId: string;
    requestId?: string;
    initialServiceDescription?: string;
  } | null;
  onClearDraftSeed: () => void;
  onRefresh: () => void;
  onOpenWorkOrders: () => void;
}

const QUOTE_STATUSES: QuoteStatus[] = [
  'Em elaboração',
  'Aguardando aprovação',
  'Aprovado',
  'Recusado',
  'Concluído',
];

export function QuotesModule({
  state,
  operatorEmail,
  draftSeed,
  onClearDraftSeed,
  onRefresh,
  onOpenWorkOrders,
}: QuotesModuleProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showEditor, setShowEditor] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [sharePreviewQuote, setSharePreviewQuote] = useState<Quote | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Editor state
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [vehicleId, setVehicleId] = useState('');
  const [sourceRequestId, setSourceRequestId] = useState<string | undefined>(undefined);
  const [items, setItems] = useState<QuoteLineItem[]>([]);
  const [notes, setNotes] = useState(state.settings.quoteTermsNote || '');
  const [validityDays, setValidityDays] = useState(7);
  const [status, setStatus] = useState<QuoteStatus>('Em elaboração');

  // Auto-open editor when coming from RequestsModule
  useEffect(() => {
    if (!draftSeed) return;
    setEditingQuote(null);
    setClientId(draftSeed.clientId);
    setVehicleId(draftSeed.vehicleId);
    setSourceRequestId(draftSeed.requestId);
    setItems([
      {
        id: `qli_${Date.now()}`,
        type: 'service',
        description: draftSeed.initialServiceDescription || 'Avaliação e serviço solicitado',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
    setNotes(state.settings.quoteTermsNote || '');
    setValidityDays(7);
    setStatus('Em elaboração');
    setError(null);
    setShowEditor(true);
    onClearDraftSeed();
  }, [draftSeed, onClearDraftSeed, state.settings.quoteTermsNote]);

  const clientVehicles = state.vehicles.filter((v) => v.clientId === clientId);

  const openNewQuote = () => {
    const firstClientId = state.clients[0]?.id || '';
    const firstVehicle = state.vehicles.find((v) => v.clientId === firstClientId);
    setEditingQuote(null);
    setClientId(firstClientId);
    setVehicleId(firstVehicle?.id || '');
    setSourceRequestId(undefined);
    setItems([
      {
        id: `qli_${Date.now()}`,
        type: 'service',
        description: '',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
    setNotes(state.settings.quoteTermsNote || '');
    setValidityDays(7);
    setStatus('Em elaboração');
    setError(null);
    setShowEditor(true);
  };

  const openEditQuote = (q: Quote) => {
    setEditingQuote(q);
    setClientId(q.clientId);
    setVehicleId(q.vehicleId);
    setSourceRequestId(q.sourceRequestId);
    setItems(q.items.map((item) => ({ ...item })));
    setNotes(q.notes || '');
    setValidityDays(q.validityDays);
    setStatus(q.status);
    setError(null);
    setShowEditor(true);
  };

  const handleClientChange = (newClientId: string) => {
    setClientId(newClientId);
    const matching = state.vehicles.filter((v) => v.clientId === newClientId);
    setVehicleId(matching[0]?.id || '');
  };

  const addLineItem = (type: 'service' | 'part') => {
    setItems((prev) => [
      ...prev,
      {
        id: `qli_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        type,
        description: '',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const updateLineItem = (
    id: string,
    patch: Partial<Omit<QuoteLineItem, 'id'>>
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeLineItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const totals = calculateQuoteTotals(items);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientId) {
      setError('Selecione um cliente.');
      return;
    }
    if (!vehicleId) {
      setError('Selecione um veículo pertencente ao cliente.');
      return;
    }
    if (items.length === 0) {
      setError('Adicione pelo menos um serviço ou peça ao orçamento.');
      return;
    }
    const hasEmptyDesc = items.some((i) => !i.description.trim());
    if (hasEmptyDesc) {
      setError('Preencha a descrição de todos os itens do orçamento.');
      return;
    }

    try {
      repository.upsertQuote({
        id: editingQuote?.id,
        clientId,
        vehicleId,
        sourceRequestId,
        items,
        notes: notes.trim() || undefined,
        validityDays: Math.max(1, Number(validityDays) || 7),
        status,
      });
      setShowEditor(false);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar orçamento.');
    }
  };

  const handleConvertToWorkOrder = (quote: Quote) => {
    const vehicle = state.vehicles.find((v) => v.id === quote.vehicleId);
    repository.createWorkOrder({
      clientId: quote.clientId,
      vehicleId: quote.vehicleId,
      quoteId: quote.id,
      summary: `Execução referente ao orçamento ${quote.code}${
        vehicle ? ` (${vehicle.brand} ${vehicle.model})` : ''
      }`,
      technicalNotes: quote.notes,
      actor: operatorEmail,
    });
    onRefresh();
    onOpenWorkOrders();
  };

  const getClient = (id: string) => state.clients.find((c) => c.id === id);
  const getVehicle = (id: string) => state.vehicles.find((v) => v.id === id);

  const buildShareText = (q: Quote) => {
    const client = getClient(q.clientId);
    const vehicle = getVehicle(q.vehicleId);
    const lines = [
      `*ATTITUDE CENTRO AUTOMOTIVO — ORÇAMENTO ${q.code}*`,
      `${BUSINESS_IDENTITY.fullAddress}`,
      ``,
      `Cliente: ${client?.name || '—'}`,
      `Veículo: ${vehicle ? `${vehicle.brand} ${vehicle.model} (${vehicle.year}) · Placa ${vehicle.plate}` : '—'}`,
      `Status: ${q.status}`,
      ``,
      `*Itens:*`,
      ...q.items.map(
        (item) =>
          `- [${item.type === 'service' ? 'Serviço' : 'Peça'}] ${item.description} (${item.quantity}x ${formatCurrencyBRL(item.unitPrice)}) = ${formatCurrencyBRL(item.quantity * item.unitPrice)}`
      ),
      ``,
      `Subtotal Serviços: ${formatCurrencyBRL(q.servicesSubtotal)}`,
      `Subtotal Peças: ${formatCurrencyBRL(q.partsSubtotal)}`,
      `*TOTAL: ${formatCurrencyBRL(q.totalAmount)}*`,
      q.notes ? `\nObservações: ${q.notes}` : '',
    ];
    return lines.filter(Boolean).join('\n');
  };

  const handleCopyShareText = async (q: Quote) => {
    try {
      await navigator.clipboard.writeText(buildShareText(q));
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      setError('Não foi possível copiar o texto do orçamento.');
    }
  };

  const filteredQuotes = state.quotes.filter((q) =>
    statusFilter === 'all' ? true : q.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
            Gestão de Orçamentos
          </h2>
          <p className="text-sm text-[#A9B2BD] mt-1">
            Montagem detalhada de serviços e peças, cálculo automático e visualização
            para compartilhamento com o cliente.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewQuote}
          disabled={state.clients.length === 0}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] disabled:opacity-50 text-[#0A0C0F] text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Abrir orçamento</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#DC2626]/15 border border-[#DC2626]/50 text-sm text-[#FCA5A5] flex items-center gap-2.5 no-print"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Editor de Orçamento */}
      {showEditor && (
        <form
          onSubmit={handleSave}
          className="p-5 sm:p-7 rounded-xl bg-[#171B20] border border-[#FF6B24]/60 space-y-6 no-print"
        >
          <div className="flex items-center justify-between border-b border-[#343B43] pb-3">
            <h3 className="text-lg font-bold text-[#F5F6F7]">
              {editingQuote ? `Editar Orçamento ${editingQuote.code}` : 'Novo Orçamento'}
            </h3>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-[#0A0C0F] flex items-center justify-center text-[#9BA3AE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Cliente *
              </label>
              <select
                value={clientId}
                onChange={(e) => handleClientChange(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              >
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Veículo *
              </label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              >
                {clientVehicles.length === 0 ? (
                  <option value="">Sem veículos cadastrados</option>
                ) : (
                  clientVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.model} ({v.plate})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as QuoteStatus)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              >
                {QUOTE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Itens (Serviços e Peças) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-bold text-[#F5F6F7]">
                Itens do orçamento
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => addLineItem('service')}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#FF6B24]" />
                  <span>Adicionar serviço</span>
                </button>
                <button
                  type="button"
                  onClick={() => addLineItem('part')}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#FF6B24]" />
                  <span>Adicionar peça</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {items.map((item) => {
                const lineTotal =
                  (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                  >
                    <div className="md:col-span-2">
                      <select
                        value={item.type}
                        onChange={(e) =>
                          updateLineItem(item.id, {
                            type: e.target.value as 'service' | 'part',
                          })
                        }
                        aria-label="Tipo do item"
                        className="w-full min-h-[40px] px-2.5 py-1.5 rounded-md bg-[#171B20] border border-[#343B43] text-xs font-semibold text-[#FF6B24]"
                      >
                        <option value="service">Serviço</option>
                        <option value="part">Peça</option>
                      </select>
                    </div>

                    <div className="md:col-span-5">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          updateLineItem(item.id, { description: e.target.value })
                        }
                        placeholder="Descrição do serviço ou peça"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-md bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateLineItem(item.id, {
                            quantity: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        aria-label="Quantidade"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-md bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums focus:outline-none focus:border-[#FF6B24]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateLineItem(item.id, {
                            unitPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        aria-label="Valor unitário em reais"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-md bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums focus:outline-none focus:border-[#FF6B24]"
                      />
                    </div>

                    <div className="md:col-span-1 flex items-center justify-between md:justify-end gap-2">
                      <span className="md:hidden text-xs font-mono text-[#D5DBE3] tabular-nums">
                        {formatCurrencyBRL(lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeLineItem(item.id)}
                        aria-label="Remover item"
                        className="min-h-[36px] min-w-[36px] rounded-md hover:bg-[#DC2626]/20 flex items-center justify-center text-[#9BA3AE] hover:text-[#FCA5A5] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-7 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                  Observações e condições para o cliente
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
                />
              </div>
              <div className="w-40">
                <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                  Validade (dias)
                </label>
                <input
                  type="number"
                  min={1}
                  value={validityDays}
                  onChange={(e) =>
                    setValidityDays(Math.max(1, Number(e.target.value) || 7))
                  }
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums"
                />
              </div>
            </div>

            <div className="md:col-span-5 p-4 rounded-lg bg-[#0A0C0F] border border-[#343B43] space-y-2.5 text-sm">
              <div className="flex justify-between text-[#B4BCC6]">
                <span>Subtotal de serviços</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyBRL(totals.servicesSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#B4BCC6]">
                <span>Subtotal de peças</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyBRL(totals.partsSubtotal)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#343B43] flex justify-between items-baseline">
                <span className="font-bold text-[#F5F6F7]">Total Geral</span>
                <span className="font-mono text-xl font-bold text-[#FF6B24] tabular-nums">
                  {formatCurrencyBRL(totals.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#D5DBE3] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold cursor-pointer"
            >
              Salvar orçamento
            </button>
          </div>
        </form>
      )}

      {/* Filtros de status */}
      <div className="flex flex-wrap items-center gap-2 no-print">
        {['all', ...QUOTE_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              statusFilter === st
                ? 'bg-[#FF6B24]/15 border-[#FF6B24] text-[#FF6B24]'
                : 'bg-[#171B20] border-[#343B43] text-[#C5CBD3] hover:border-[#9BA3AE]'
            }`}
          >
            {st === 'all' ? 'Todos' : st}
          </button>
        ))}
      </div>

      {/* Lista de orçamentos */}
      <div className="space-y-4 no-print">
        {filteredQuotes.length === 0 ? (
          <div className="p-10 rounded-xl bg-[#171B20] border border-[#343B43] text-center text-sm text-[#9BA3AE]">
            Nenhum orçamento encontrado para este status.
          </div>
        ) : (
          filteredQuotes.map((q) => {
            const client = getClient(q.clientId);
            const vehicle = getVehicle(q.vehicleId);

            return (
              <article
                key={q.id}
                className="p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#9BA3AE] tabular-nums">
                      <span className="text-[#F5F6F7] font-semibold">{q.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateTimeBR(q.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#FF6B24] font-semibold">{q.status}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#F5F6F7] mt-1">
                      {client?.name || 'Cliente'} —{' '}
                      {vehicle
                        ? `${vehicle.brand} ${vehicle.model} (${vehicle.plate})`
                        : 'Veículo'}
                    </h3>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs text-[#9BA3AE] block">Total</span>
                    <span className="font-mono text-xl font-bold text-[#F5F6F7] tabular-nums">
                      {formatCurrencyBRL(q.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#343B43]/70 text-xs text-[#B4BCC6]">
                  <span className="tabular-nums">
                    {q.items.length} item(ns) · Serviços:{' '}
                    {formatCurrencyBRL(q.servicesSubtotal)} · Peças:{' '}
                    {formatCurrencyBRL(q.partsSubtotal)}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSharePreviewQuote(q)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-medium text-[#F5F6F7] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#FF6B24]" />
                      <span>Visualizar para cliente</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditQuote(q)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-medium text-[#F5F6F7] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>

                    {q.status === 'Aprovado' && (
                      <button
                        type="button"
                        onClick={() => handleConvertToWorkOrder(q)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Abrir Ordem de Serviço</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Modal de visualização compartilhável para o cliente */}
      {sharePreviewQuote && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-3xl rounded-xl bg-[#171B20] border border-[#343B43] p-6 sm:p-8 space-y-6 print-sheet my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[#343B43] pb-4">
              <div>
                <BrandMark officialLogoUrl={state.settings.officialLogoUrl} compact />
                <p className="text-xs text-[#A9B2BD] mt-2">
                  {BUSINESS_IDENTITY.fullAddress}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-bold text-[#FF6B24]">
                  {sharePreviewQuote.code}
                </p>
                <p className="text-xs text-[#9BA3AE]">
                  Status: {sharePreviewQuote.status}
                </p>
                <button
                  type="button"
                  onClick={() => setSharePreviewQuote(null)}
                  className="no-print mt-2 text-xs text-[#C5CBD3] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Fechar</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#0A0C0F]/60 p-4 rounded-lg border border-[#343B43]/70">
              <div>
                <span className="text-xs text-[#9BA3AE] block">Cliente</span>
                <span className="font-semibold text-[#F5F6F7]">
                  {getClient(sharePreviewQuote.clientId)?.name || '—'}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#9BA3AE] block">Veículo</span>
                <span className="font-semibold text-[#F5F6F7]">
                  {(() => {
                    const v = getVehicle(sharePreviewQuote.vehicleId);
                    return v
                      ? `${v.brand} ${v.model} (${v.year}) · Placa ${v.plate}`
                      : '—';
                  })()}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#343B43] text-xs text-[#9BA3AE]">
                    <th className="py-2 pr-3">Tipo</th>
                    <th className="py-2 pr-3">Descrição</th>
                    <th className="py-2 px-3 text-right">Qtd</th>
                    <th className="py-2 px-3 text-right">Unitário</th>
                    <th className="py-2 pl-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#343B43]/60">
                  {sharePreviewQuote.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 text-xs text-[#FF6B24]">
                        {item.type === 'service' ? 'Serviço' : 'Peça'}
                      </td>
                      <td className="py-2.5 pr-3 text-[#F5F6F7]">
                        {item.description}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {formatCurrencyBRL(item.unitPrice)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums">
                        {formatCurrencyBRL(item.quantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row justify-between gap-4 pt-3 border-t border-[#343B43]">
              <div className="text-xs text-[#B4BCC6] max-w-md space-y-1">
                <p className="font-semibold text-[#F5F6F7]">Observações:</p>
                <p>{sharePreviewQuote.notes || 'Sem observações adicionais.'}</p>
                <p className="text-[#9BA3AE]">
                  Validade da proposta: {sharePreviewQuote.validityDays} dias.
                </p>
              </div>

              <div className="space-y-1 text-right min-w-[200px]">
                <p className="text-xs text-[#B4BCC6] tabular-nums">
                  Serviços: {formatCurrencyBRL(sharePreviewQuote.servicesSubtotal)}
                </p>
                <p className="text-xs text-[#B4BCC6] tabular-nums">
                  Peças: {formatCurrencyBRL(sharePreviewQuote.partsSubtotal)}
                </p>
                <p className="text-xl font-mono font-bold text-[#FF6B24] tabular-nums pt-1">
                  {formatCurrencyBRL(sharePreviewQuote.totalAmount)}
                </p>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#343B43]">
              <button
                type="button"
                onClick={() => handleCopyShareText(sharePreviewQuote)}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] inline-flex items-center gap-2 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#FF6B24]" />
                <span>{copiedShare ? 'Copiado!' : 'Copiar resumo'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#FF6B24]" />
                <span>Imprimir / PDF</span>
              </button>

              {(() => {
                const clientPhone = getClient(sharePreviewQuote.clientId)?.whatsapp || '';
                const waUrl = buildWhatsAppLink(
                  clientPhone,
                  buildShareText(sharePreviewQuote)
                );
                return waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-[#0A0C0F] text-xs font-bold inline-flex items-center gap-2"
                  >
                    <MessageSquareShare className="w-3.5 h-3.5" />
                    <span>Abrir no WhatsApp</span>
                  </a>
                ) : null;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
