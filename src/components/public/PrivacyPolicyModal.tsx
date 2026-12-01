import { ShieldCheck, X } from 'lucide-react';
import { BUSINESS_IDENTITY } from '../../services/catalog';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl bg-[#171B20] border border-[#343B43] p-6 sm:p-8 space-y-5 text-sm text-[#D5DBE3]">
        <div className="flex items-start justify-between gap-4 border-b border-[#343B43] pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#FF6B24] shrink-0" />
            <h2 id="privacy-title" className="text-lg font-bold text-[#F5F6F7]">
              Política de Privacidade e Proteção de Dados (LGPD)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar política de privacidade"
            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-[#0A0C0F] flex items-center justify-center text-[#9BA3AE] hover:text-[#F5F6F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 leading-relaxed text-[#B4BCC6]">
          <p>
            Esta plataforma digital foi estruturada para a{' '}
            <strong className="text-[#F5F6F7]">{BUSINESS_IDENTITY.name}</strong> (
            {BUSINESS_IDENTITY.fullAddress}) em conformidade com os princípios da Lei
            Geral de Proteção de Dados (Lei nº 13.709/2018 – LGPD).
          </p>

          <div>
            <h3 className="font-semibold text-[#F5F6F7] mb-1">
              1. Ambiente Demonstrativo Atual
            </h3>
            <p>
              Na versão demonstrativa atual, os dados preenchidos nos formulários de
              orçamento, agendamento ou contato são armazenados exclusivamente no
              armazenamento local do seu navegador (localStorage) para avaliação
              funcional, não sendo enviados automaticamente para servidores externos ou
              mensageria sem integração ativa.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-[#F5F6F7] mb-1">
              2. Finalidade dos Dados Coletados
            </h3>
            <p>
              Nome, telefone/WhatsApp, e-mail opcional e informações do veículo são
              coletados exclusivamente para elaboração de orçamentos, solicitação de
              agendamentos e comunicação relacionada ao atendimento automotivo.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-[#F5F6F7] mb-1">
              3. Controle de Acesso e Segurança
            </h3>
            <p>
              Registros de clientes, veículos, orçamentos e ordens de serviço são
              segregados da área pública e acessíveis somente mediante autenticação no
              painel administrativo.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-[#F5F6F7] mb-1">
              4. Direitos do Titular
            </h3>
            <p>
              O titular poderá solicitar confirmação, correção ou exclusão de seus dados
              pessoais a qualquer momento pelos canais oficiais da oficina ou remover os
              dados locais de demonstração diretamente nas configurações do painel.
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
