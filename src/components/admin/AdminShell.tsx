import { useState } from 'react';
import {
  Calendar,
  Car,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import type { AdminSession, DemoDatabaseState } from '../../types/domain';
import { BrandMark } from '../BrandMark';
import { AdminOverview, type AdminSectionKey } from './AdminOverview';
import { AppointmentsModule } from './AppointmentsModule';
import { ClientsModule } from './ClientsModule';
import { QuotesModule } from './QuotesModule';
import { RequestsModule } from './RequestsModule';
import { SettingsModule } from './SettingsModule';
import { VehiclesModule } from './VehiclesModule';
import { WorkOrdersModule } from './WorkOrdersModule';

interface AdminShellProps {
  session: AdminSession;
  state: DemoDatabaseState;
  onRefresh: () => void;
  onLogout: () => void;
  onViewPublicSite: () => void;
}

const MENU_ITEMS: Array<{
  key: AdminSectionKey;
  number: string;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { key: 'overview', number: '01', label: 'Visão geral', icon: LayoutDashboard },
  { key: 'clients', number: '02', label: 'Clientes', icon: Users },
  { key: 'vehicles', number: '03', label: 'Veículos', icon: Car },
  { key: 'requests', number: '04', label: 'Solicitações', icon: Inbox },
  { key: 'quotes', number: '05', label: 'Orçamentos', icon: FileText },
  { key: 'appointments', number: '06', label: 'Agendamentos', icon: Calendar },
  { key: 'work-orders', number: '07', label: 'Serviços', icon: Wrench },
  { key: 'settings', number: '08', label: 'Configurações', icon: Settings },
];

export function AdminShell({
  session,
  state,
  onRefresh,
  onLogout,
  onViewPublicSite,
}: AdminShellProps) {
  const [activeSection, setActiveSection] = useState<AdminSectionKey>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [quoteDraftSeed, setQuoteDraftSeed] = useState<{
    clientId: string;
    vehicleId: string;
    requestId?: string;
    initialServiceDescription?: string;
  } | null>(null);

  const currentItem =
    MENU_ITEMS.find((m) => m.key === activeSection) || MENU_ITEMS[0];

  const handleSelectSection = (key: AdminSectionKey) => {
    setActiveSection(key);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-[#F5F6F7] flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-[268px] lg:flex-col lg:fixed lg:inset-y-0 bg-[#171B20] border-r border-[#343B43] no-print">
        <div className="h-16 px-5 flex items-center border-b border-[#343B43]">
          <BrandMark officialLogoUrl={state.settings.officialLogoUrl} compact />
        </div>

        <nav
          aria-label="Menu administrativo"
          className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        >
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectSection(item.key)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#FF6B24] text-[#0A0C0F] font-bold'
                    : 'text-[#C5CBD3] hover:bg-[#0A0C0F]/60 hover:text-[#F5F6F7]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="font-mono text-xs opacity-75 tabular-nums">
                  {item.number}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#343B43] space-y-2.5">
          <div className="text-xs text-[#9BA3AE] truncate">
            Operador: <span className="text-[#F5F6F7]">{session.operatorEmail}</span>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onViewPublicSite}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-medium text-[#D5DBE3] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#FF6B24]" />
              <span>Site comercial</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#DC2626]/20 border border-[#343B43] text-xs font-medium text-[#FCA5A5] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Encerrar sessão</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Drawer Sidebar Mobile */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#171B20] border-r border-[#343B43] flex flex-col h-full">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[#343B43]">
              <BrandMark officialLogoUrl={state.settings.officialLogoUrl} compact />
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#9BA3AE]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectSection(item.key)}
                    className={`w-full min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-3 ${
                      active
                        ? 'bg-[#FF6B24] text-[#0A0C0F] font-bold'
                        : 'text-[#C5CBD3] hover:bg-[#0A0C0F]/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="font-mono text-xs opacity-75">{item.number}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#343B43] space-y-2">
              <button
                type="button"
                onClick={onViewPublicSite}
                className="w-full min-h-[42px] px-3 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs font-medium text-[#D5DBE3]"
              >
                Voltar ao site comercial
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full min-h-[42px] px-3 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs font-medium text-[#FCA5A5]"
              >
                Encerrar sessão
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Área principal */}
      <div className="flex-1 lg:pl-[268px] flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#0A0C0F]/95 backdrop-blur-md border-b border-[#343B43] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-lg text-[#F5F6F7] hover:bg-[#171B20] cursor-pointer"
              aria-label="Abrir menu administrativo"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-[#9BA3AE] truncate">
              Painel Administrativo <span className="mx-1.5">/</span>{' '}
              <span className="text-[#F5F6F7] font-semibold">{currentItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#A9B2BD]">
              Demo local · Dados de exemplo
            </span>
            <button
              type="button"
              onClick={onViewPublicSite}
              className="lg:hidden min-h-[38px] px-3 rounded-lg bg-[#171B20] border border-[#343B43] text-xs text-[#F5F6F7]"
            >
              Site
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeSection === 'overview' && (
            <AdminOverview state={state} onNavigate={handleSelectSection} />
          )}
          {activeSection === 'clients' && (
            <ClientsModule state={state} onRefresh={onRefresh} />
          )}
          {activeSection === 'vehicles' && (
            <VehiclesModule state={state} onRefresh={onRefresh} />
          )}
          {activeSection === 'requests' && (
            <RequestsModule
              state={state}
              onRefresh={onRefresh}
              onConvertRequestToQuote={(seed) => {
                setQuoteDraftSeed(seed);
                setActiveSection('quotes');
              }}
            />
          )}
          {activeSection === 'quotes' && (
            <QuotesModule
              state={state}
              operatorEmail={session.operatorEmail}
              draftSeed={quoteDraftSeed}
              onClearDraftSeed={() => setQuoteDraftSeed(null)}
              onRefresh={onRefresh}
              onOpenWorkOrders={() => setActiveSection('work-orders')}
            />
          )}
          {activeSection === 'appointments' && (
            <AppointmentsModule state={state} onRefresh={onRefresh} />
          )}
          {activeSection === 'work-orders' && (
            <WorkOrdersModule
              state={state}
              operatorEmail={session.operatorEmail}
              onRefresh={onRefresh}
            />
          )}
          {activeSection === 'settings' && (
            <SettingsModule
              state={state}
              authToken={session.token}
              onRefresh={onRefresh}
            />
          )}
        </main>
      </div>
    </div>
  );
}
