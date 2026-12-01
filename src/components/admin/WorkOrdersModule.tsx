import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Lock,
  Plus,
  ShieldAlert,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { repository } from '../../services/repository';
import { formatCurrencyBRL, formatDateTimeBR } from '../../services/validation';
import {
  WORK_ORDER_STAGES,
  type DemoDatabaseState,
  type WorkOrder,
  type WorkOrderStage,
} from '../../types/domain';

interface WorkOrdersModuleProps {
  state: DemoDatabaseState;
  operatorEmail: string;
  onRefresh: () => void;
}

export function WorkOrdersModule({
  state,
  operatorEmail,
  onRefresh,
}: WorkOrdersModuleProps) {
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    state.workOrders[0]?.id || null
  );
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create form state
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [vehicleId, setVehicleId] = useState(
    state.vehicles.find((v) => v.clientId === (state.clients[0]?.id || ''))?.id || ''
  );
  const [summary, setSummary] = useState('');
  const [technicalNotes, setTechnicalNotes] = useState('');

  // Stage transition note
  const [transitionNote, setTransitionNote] = useState('');

  // Additional service form
  const [addDesc, setAddDesc] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addNotes, setAddNotes] = useState('');
  const [authChannelByItem, setAuthChannelByItem] = useState<Record<string, string>>(
    {}
  );

  const clientVehicles = state.vehicles.filter((v) => v.clientId === clientId);
  const selectedOrder: WorkOrder | undefined =
    state.workOrders.find((w) => w.id === selectedOrderId) || state.workOrders[0];

  const getClientName = (id: string) =>
    state.clients.find((c) => c.id === id)?.name || 'Cliente não encontrado';
  const getVehicleLabel = (id: string) => {
    const v = state.vehicles.find((item) => item.id === id);
    return v ? `${v.brand} ${v.model} (${v.year}) · ${v.plate}` : 'Veículo';
  };

  const handleCreateOrder = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!clientId || !vehicleId) {
      setError('Selecione o cliente e o veículo para abrir a ordem de serviço.');
      return;
    }
    if (summary.trim().length < 5) {
      setError('Descreva o resumo do atendimento (mínimo 5 caracteres).');
      return;
    }
    const created = repository.createWorkOrder({
      clientId,
      vehicleId,
      summary,
      technicalNotes,
      actor: operatorEmail,
    });
    setShowCreateForm(false);
    setSummary('');
    setTechnicalNotes('');
    setSelectedOrderId(created.id);
    onRefresh();
  };

  const handleStageTransition = (order: WorkOrder, toStage: WorkOrderStage) => {
    setError(null);
    try {
      repository.transitionWorkOrderStage({
        workOrderId: order.id,
        toStage,
        actor: operatorEmail,
        note: transitionNote || `Avanço para etapa: ${toStage}.`,
      });
      setTransitionNote('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível alterar a etapa.');
    }
  };

  const handleAddAdditionalService = (e: FormEvent, orderId: string) => {
    e.preventDefault();
    setError(null);
    if (addDesc.trim().length < 4) {
      setError('Descreva o serviço adicional identificado.');
      return;
    }
    const price = Number(addPrice);
    if (!Number.isFinite(price) || price < 0) {
      setError('Informe um valor estimado válido.');
      return;
    }

    repository.addAdditionalServiceToOrder({
      workOrderId: orderId,
      description: addDesc,
      estimatedPrice: price,
      notes: addNotes,
    });
    setAddDesc('');
    setAddPrice('');
    setAddNotes('');
    onRefresh();
  };

  const handleApproveAdditional = (
    orderId: string,
    additionalServiceId: string,
    status: 'Autorizado pelo cliente' | 'Recusado pelo cliente'
  ) => {
    setError(null);
    try {
      const channel = authChannelByItem[additionalServiceId] || '';
      repository.updateAdditionalServiceApproval({
        workOrderId: orderId,
        additionalServiceId,
        approvalStatus: status,
        authorizationChannel:
          status === 'Autorizado pelo cliente' ? channel : 'Recusado via atendimento',
      });
      onRefresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao registrar autorização do serviço adicional.'
      );
    }
  };

  const filteredOrders = state.workOrders.filter((w) =>
    stageFilter === 'all' ? true : w.stage === stageFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
            Controle de Ordens de Serviço
          </h2>
          <p className="text-sm text-[#A9B2BD] mt-1">
            Fluxo técnico em 8 etapas com histórico auditável e trava de autorização para
            serviços adicionais.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          disabled={state.clients.length === 0 || state.vehicles.length === 0}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] disabled:opacity-50 text-[#0A0C0F] text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Ordem de Serviço</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#DC2626]/15 border border-[#DC2626]/60 text-sm text-[#FCA5A5] flex items-start gap-2.5"
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-[#F87171]" />
          <span>{error}</span>
        </div>
      )}

      {showCreateForm && (
        <form
          onSubmit={handleCreateOrder}
          className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#FF6B24]/60 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#343B43] pb-3">
            <h3 className="text-base font-bold text-[#F5F6F7]">
              Abrir Ordem de Serviço
            </h3>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="min-h-[34px] min-w-[34px] rounded-lg hover:bg-[#0A0C0F] flex items-center justify-center text-[#9BA3AE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Cliente *
              </label>
              <select
                value={clientId}
                onChange={(e) => {
                  const id = e.target.value;
                  setClientId(id);
                  setVehicleId(
                    state.vehicles.find((v) => v.clientId === id)?.id || ''
                  );
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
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
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
              >
                {clientVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.model} ({v.plate})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
              Resumo do atendimento *
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Ex.: Avaliação de ruído na suspensão dianteira"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
              Notas técnicas iniciais
            </label>
            <textarea
              rows={2}
              value={technicalNotes}
              onChange={(e) => setTechnicalNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7]"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs text-[#C5CBD3] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 py-2 rounded-lg bg-[#FF6B24] text-[#0A0C0F] text-xs font-bold cursor-pointer"
            >
              Criar Ordem
            </button>
          </div>
        </form>
      )}

      {/* Filtros por etapa */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStageFilter('all')}
          className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
            stageFilter === 'all'
              ? 'bg-[#FF6B24]/15 border-[#FF6B24] text-[#FF6B24]'
              : 'bg-[#171B20] border-[#343B43] text-[#C5CBD3]'
          }`}
        >
          Todas etapas
        </button>
        {WORK_ORDER_STAGES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStageFilter(st)}
            className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
              stageFilter === st
                ? 'bg-[#FF6B24]/15 border-[#FF6B24] text-[#FF6B24]'
                : 'bg-[#171B20] border-[#343B43] text-[#C5CBD3]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lista lateral de Ordens */}
        <div className="lg:col-span-4 space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#171B20] border border-[#343B43] text-center text-sm text-[#9BA3AE]">
              Nenhuma ordem de serviço encontrada.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              const pendingExtraCount = order.additionalServices.filter(
                (a) => a.approvalStatus === 'Pendente de autorização do cliente'
              ).length;

              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    setSelectedOrderId(order.id);
                    setError(null);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-[#171B20] border-[#FF6B24]'
                      : 'bg-[#171B20] border-[#343B43] hover:border-[#9BA3AE]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#F5F6F7] tabular-nums">
                      {order.orderNumber}
                    </span>
                    <span className="text-[#FF6B24] font-semibold">{order.stage}</span>
                  </div>
                  <p className="text-sm font-bold text-[#F5F6F7] truncate">
                    {getVehicleLabel(order.vehicleId)}
                  </p>
                  <p className="text-xs text-[#A9B2BD] truncate">
                    {getClientName(order.clientId)}
                  </p>
                  {pendingExtraCount > 0 && (
                    <p className="text-[11px] font-semibold text-[#FBBF24] flex items-center gap-1 pt-1">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>
                        {pendingExtraCount} adicional(is) pendente(s) de autorização
                      </span>
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Detalhe e controle da ordem selecionada */}
        {selectedOrder && (
          <div className="lg:col-span-8 p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#343B43] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#343B43] pb-4">
              <div>
                <p className="text-xs font-mono text-[#9BA3AE] tabular-nums">
                  {selectedOrder.orderNumber} · Atualizado em{' '}
                  {formatDateTimeBR(selectedOrder.updatedAt)}
                </p>
                <h3 className="text-xl font-bold text-[#F5F6F7] mt-1">
                  {selectedOrder.summary}
                </h3>
                <p className="text-sm text-[#B4BCC6] mt-0.5">
                  {getClientName(selectedOrder.clientId)} ·{' '}
                  {getVehicleLabel(selectedOrder.vehicleId)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B24] shrink-0">
                <Wrench className="w-4 h-4" />
                <span>{selectedOrder.stage}</span>
              </span>
            </div>

            {/* Fluxo de 8 etapas */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#9BA3AE]">
                  Fluxo de atendimento (8 etapas)
                </span>
                <input
                  type="text"
                  value={transitionNote}
                  onChange={(e) => setTransitionNote(e.target.value)}
                  placeholder="Nota opcional para o histórico ao mudar etapa..."
                  className="sm:w-80 min-h-[36px] px-3 py-1 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs text-[#F5F6F7]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WORK_ORDER_STAGES.map((stageName, idx) => {
                  const currentIdx = WORK_ORDER_STAGES.indexOf(selectedOrder.stage);
                  const isCurrent = stageName === selectedOrder.stage;
                  const isDone = idx < currentIdx;

                  return (
                    <button
                      key={stageName}
                      type="button"
                      onClick={() => {
                        if (!isCurrent) {
                          handleStageTransition(selectedOrder, stageName);
                        }
                      }}
                      className={`min-h-[46px] p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#FF6B24] border-[#FF6B24] text-[#0A0C0F]'
                          : isDone
                          ? 'bg-[#0A0C0F] border-[#4ADE80]/50 text-[#D5DBE3] hover:border-[#FF6B24]'
                          : 'bg-[#0A0C0F] border-[#343B43] text-[#9BA3AE] hover:border-[#F5F6F7] hover:text-[#F5F6F7]'
                      }`}
                    >
                      <span className="block text-[10px] font-mono opacity-80 tabular-nums">
                        Etapa 0{idx + 1}
                      </span>
                      <span className="block text-xs font-bold leading-tight mt-0.5">
                        {stageName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Serviços adicionais descobertos (Proteção contra execução sem autorização) */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#0A0C0F] border border-[#343B43] space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-[#F5F6F7] flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#FF6B24]" />
                    <span>Serviços adicionais e autorização do cliente</span>
                  </h4>
                  <p className="text-xs text-[#A9B2BD] mt-1">
                    Nenhum serviço adicional pode ser tratado como aprovado ou avançar
                    para Execução sem registro explícito de autorização do cliente.
                  </p>
                </div>
              </div>

              {selectedOrder.additionalServices.length > 0 && (
                <div className="space-y-3">
                  {selectedOrder.additionalServices.map((addItem) => {
                    const isPending =
                      addItem.approvalStatus === 'Pendente de autorização do cliente';
                    const isApproved =
                      addItem.approvalStatus === 'Autorizado pelo cliente';

                    return (
                      <div
                        key={addItem.id}
                        className="p-3.5 rounded-lg bg-[#171B20] border border-[#343B43] space-y-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[#F5F6F7]">
                              {addItem.description}
                            </p>
                            <p className="text-xs font-mono text-[#D5DBE3] tabular-nums">
                              Estimativa: {formatCurrencyBRL(addItem.estimatedPrice)}
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              isApproved
                                ? 'text-[#4ADE80]'
                                : isPending
                                ? 'text-[#FBBF24]'
                                : 'text-[#F87171]'
                            }`}
                          >
                            {isApproved ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : isPending ? (
                              <Clock className="w-3.5 h-3.5" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5" />
                            )}
                            <span>{addItem.approvalStatus}</span>
                          </span>
                        </div>

                        {addItem.authorizationChannel && (
                          <p className="text-xs text-[#9BA3AE]">
                            Registro: {addItem.authorizationChannel} em{' '}
                            {addItem.authorizedAt
                              ? formatDateTimeBR(addItem.authorizedAt)
                              : '—'}
                          </p>
                        )}

                        {isPending && (
                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <input
                              type="text"
                              value={authChannelByItem[addItem.id] || ''}
                              onChange={(e) =>
                                setAuthChannelByItem((prev) => ({
                                  ...prev,
                                  [addItem.id]: e.target.value,
                                }))
                              }
                              placeholder="Canal de autorização (ex.: WhatsApp 14h20)"
                              className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs text-[#F5F6F7]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleApproveAdditional(
                                  selectedOrder.id,
                                  addItem.id,
                                  'Autorizado pelo cliente'
                                )
                              }
                              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#22C55E] text-[#0A0C0F] text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              Registrar autorização
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleApproveAdditional(
                                  selectedOrder.id,
                                  addItem.id,
                                  'Recusado pelo cliente'
                                )
                              }
                              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs text-[#FCA5A5] cursor-pointer whitespace-nowrap"
                            >
                              Recusar
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Registrar novo serviço adicional */}
              <form
                onSubmit={(e) => handleAddAdditionalService(e, selectedOrder.id)}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-[#343B43]/70"
              >
                <div className="sm:col-span-6">
                  <input
                    type="text"
                    value={addDesc}
                    onChange={(e) => setAddDesc(e.target.value)}
                    placeholder="Novo item adicional identificado no diagnóstico..."
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#171B20] border border-[#343B43] text-xs text-[#F5F6F7]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={addPrice}
                    onChange={(e) => setAddPrice(e.target.value)}
                    placeholder="Valor est. (R$)"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#171B20] border border-[#343B43] text-xs text-[#F5F6F7] tabular-nums"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-xs font-bold cursor-pointer"
                  >
                    + Adicional
                  </button>
                </div>
              </form>
            </div>

            {/* Histórico de alterações */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#9BA3AE]">
                Histórico completo de alterações ({selectedOrder.history.length})
              </h4>
              <div className="divide-y divide-[#343B43]/60 border border-[#343B43] rounded-lg bg-[#0A0C0F]/60">
                {[...selectedOrder.history].reverse().map((entry) => (
                  <div key={entry.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#F5F6F7]">
                        {entry.fromStage
                          ? `${entry.fromStage} → ${entry.toStage}`
                          : entry.toStage}
                      </span>
                      <span className="font-mono text-[#9BA3AE] tabular-nums">
                        {formatDateTimeBR(entry.timestamp)} · {entry.actor}
                      </span>
                    </div>
                    <p className="text-[#B4BCC6]">{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
