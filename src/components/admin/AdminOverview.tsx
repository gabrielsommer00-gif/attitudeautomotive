import {
  ArrowRight,
  Calendar,
  Car,
  ClipboardList,
  FileText,
  History,
  Inbox,
  Users,
  Wrench,
} from 'lucide-react';
import { formatCurrencyBRL, formatDateTimeBR } from '../../services/validation';
import type { DemoDatabaseState } from '../../types/domain';

export type AdminSectionKey =
  | 'overview'
  | 'clients'
  | 'vehicles'
  | 'requests'
  | 'quotes'
  | 'appointments'
  | 'work-orders'
  | 'settings';

interface AdminOverviewProps {
  state: DemoDatabaseState;
  onNavigate: (section: AdminSectionKey) => void;
}

export function AdminOverview({ state, onNavigate }: AdminOverviewProps) {
  const totalRequests =
    state.quoteRequests.length + state.contactMessages.length;
  const pendingQuotes = state.quotes.filter(
    (q) => q.status === 'Em elaboração' || q.status === 'Aguardando aprovação'
  ).length;
  const activeAppointments = state.appointments.filter(
    (a) => a.status !== 'Reagendamento necessário'
  ).length;
  const pendingAppointments = state.appointments.filter(
    (a) =>
      a.status === 'Solicitação recebida' ||
      a.status === 'Aguardando confirmação'
  ).length;
  const activeWorkOrders = state.workOrders.filter(
    (w) => w.stage !== 'Entrega'
  ).length;
  const completedHistoryCount =
    state.workOrders.filter((w) => w.stage === 'Entrega').length +
    state.quotes.filter((q) => q.status === 'Concluído').length;

  const kpis = [
    {
      label: 'Total de solicitações',
      value: totalRequests,
      sub: `${state.quoteRequests.filter((r) => r.status === 'Nova').length} novas de orçamento`,
      icon: Inbox,
      target: 'requests' as AdminSectionKey,
    },
    {
      label: 'Orçamentos pendentes',
      value: pendingQuotes,
      sub: `${state.quotes.length} orçamentos no total`,
      icon: FileText,
      target: 'quotes' as AdminSectionKey,
    },
    {
      label: 'Agendamentos',
      value: activeAppointments,
      sub: `${pendingAppointments} aguardando confirmação`,
      icon: Calendar,
      target: 'appointments' as AdminSectionKey,
    },
    {
      label: 'Clientes cadastrados',
      value: state.clients.length,
      sub: `${state.vehicles.length} veículos registrados`,
      icon: Users,
      target: 'clients' as AdminSectionKey,
    },
    {
      label: 'Serviços em andamento',
      value: activeWorkOrders,
      sub: 'Ordens antes da entrega',
      icon: Wrench,
      target: 'work-orders' as AdminSectionKey,
    },
    {
      label: 'Histórico de atendimentos',
      value: completedHistoryCount,
      sub: 'Ordens entregues e concluídas',
      icon: History,
      target: 'work-orders' as AdminSectionKey,
    },
  ];

  const getClientName = (id: string) =>
    state.clients.find((c) => c.id === id)?.name || 'Cliente não encontrado';
  const getVehicleLabel = (id: string) => {
    const v = state.vehicles.find((item) => item.id === id);
    return v ? `${v.brand} ${v.model} (${v.plate})` : 'Veículo';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
          Visão geral operacional
        </h2>
        <p className="text-sm text-[#A9B2BD] mt-1">
          Resumo dos registros locais demonstrativos da Attitude Centro Automotivo.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="text-left p-5 rounded-xl bg-[#171B20] border border-[#343B43] hover:border-[#FF6B24]/70 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.05em] text-[#A9B2BD]">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4 text-[#FF6B24] shrink-0" />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-3xl font-bold text-[#F5F6F7] tabular-nums">
                  {kpi.value}
                </span>
                <span className="text-xs text-[#9BA3AE] inline-flex items-center gap-1">
                  <span>{kpi.sub}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FF6B24]" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Listas recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Solicitações recentes */}
        <div className="p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#FF6B24]" />
              <h3 className="text-base font-bold text-[#F5F6F7]">
                Últimas solicitações de orçamento
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('requests')}
              className="text-xs font-semibold text-[#FF6B24] hover:underline cursor-pointer"
            >
              Ver todas
            </button>
          </div>

          {state.quoteRequests.length === 0 ? (
            <p className="text-sm text-[#9BA3AE] py-6 text-center">
              Nenhuma solicitação registrada no momento.
            </p>
          ) : (
            <div className="divide-y divide-[#343B43]/60">
              {state.quoteRequests.slice(0, 4).map((req) => (
                <div key={req.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#9BA3AE] tabular-nums">
                      {req.protocol} · {formatDateTimeBR(req.createdAt)}
                    </span>
                    <span className="font-semibold text-[#FF6B24]">{req.status}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#F5F6F7]">
                    {req.clientName} — {req.vehicleBrand} {req.vehicleModel} (
                    {req.vehicleYear})
                  </p>
                  <p className="text-xs text-[#B4BCC6] truncate">
                    {req.desiredService} · {req.problemDescription}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ordens de serviço e orçamentos */}
        <div className="p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-[#FF6B24]" />
              <h3 className="text-base font-bold text-[#F5F6F7]">
                Ordens de serviço e orçamentos ativos
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('work-orders')}
              className="text-xs font-semibold text-[#FF6B24] hover:underline cursor-pointer"
            >
              Gerenciar
            </button>
          </div>

          {state.workOrders.length === 0 && state.quotes.length === 0 ? (
            <p className="text-sm text-[#9BA3AE] py-6 text-center">
              Nenhuma ordem de serviço ou orçamento registrado.
            </p>
          ) : (
            <div className="divide-y divide-[#343B43]/60">
              {state.workOrders.slice(0, 3).map((wo) => (
                <div key={wo.id} className="py-3 first:pt-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#9BA3AE] tabular-nums">
                      {wo.orderNumber}
                    </span>
                    <span className="font-semibold text-[#4ADE80]">{wo.stage}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#F5F6F7]">
                    {getVehicleLabel(wo.vehicleId)} · {getClientName(wo.clientId)}
                  </p>
                  <p className="text-xs text-[#B4BCC6] truncate">{wo.summary}</p>
                </div>
              ))}

              {state.quotes.slice(0, 2).map((q) => (
                <div key={q.id} className="py-3 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#9BA3AE] tabular-nums">
                      {q.code} · {q.status}
                    </span>
                    <span className="font-mono font-semibold text-[#F5F6F7] tabular-nums">
                      {formatCurrencyBRL(q.totalAmount)}
                    </span>
                  </div>
                  <p className="text-xs text-[#B4BCC6]">
                    {getClientName(q.clientId)} · {getVehicleLabel(q.vehicleId)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
