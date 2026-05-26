import { format } from "date-fns";
import type { Customer, Vehicle } from "./types";
import { dateBR, money } from "./utils";

export const defaultContractTemplate = `CONTRATO DE COMPRA E VENDA DE VEÍCULO COM PAGAMENTO POR PROMISSÓRIA

VENDEDORA:
Martins Veículos, pessoa jurídica ou estabelecimento comercial responsável pela venda do veículo descrito neste contrato.

COMPRADOR:
{{cliente_nome}}, inscrito no CPF sob o número {{cliente_cpf}}, RG {{cliente_rg}}, residente e domiciliado em {{cliente_endereco}}, telefone {{cliente_telefone}}.

CLÁUSULA 1: DO OBJETO
A VENDEDORA vende ao COMPRADOR o veículo abaixo descrito:

Marca: {{veiculo_marca}}
Modelo: {{veiculo_modelo}}
Ano: {{veiculo_ano}}
Cor: {{veiculo_cor}}
Placa: {{veiculo_placa}}
Renavam: {{veiculo_renavam}}
Chassi: {{veiculo_chassi}}

CLÁUSULA 2: DO VALOR DA VENDA
O valor total da venda é de {{valor_total}}.

O COMPRADOR pagou a título de entrada o valor de {{valor_entrada}}.

O saldo restante será pago por meio de promissórias, em {{quantidade_parcelas}} parcelas de {{valor_parcela}}, com primeiro vencimento em {{data_primeiro_vencimento}}.

CLÁUSULA 3: DO PAGAMENTO
O COMPRADOR se compromete a pagar as parcelas nas datas acordadas.

O atraso no pagamento poderá gerar cobrança, bloqueio de novas negociações e demais medidas permitidas em lei.

CLÁUSULA 4: DA RESPONSABILIDADE PELO VEÍCULO
A partir da assinatura deste contrato e entrega do veículo, o COMPRADOR assume total responsabilidade sobre multas, impostos, taxas, conservação, uso, danos e demais obrigações relacionadas ao veículo.

CLÁUSULA 5: DA INADIMPLÊNCIA
Em caso de atraso ou inadimplência, a VENDEDORA poderá realizar contato com o COMPRADOR e suas referências informadas para cobrança dos valores em aberto.

CLÁUSULA 6: DAS REFERÊNCIAS
O COMPRADOR informa como referências pessoais:

Referência 1:
Nome: {{referencia_1_nome}}
Telefone: {{referencia_1_telefone}}
Parentesco: {{referencia_1_parentesco}}

Referência 2:
Nome: {{referencia_2_nome}}
Telefone: {{referencia_2_telefone}}
Parentesco: {{referencia_2_parentesco}}

CLÁUSULA 7: DO FORO
As partes elegem o foro da comarca da sede da VENDEDORA para resolver eventuais questões relacionadas ao presente contrato.

E por estarem de acordo, as partes assinam o presente contrato.

Data: {{data_contrato}}

VENDEDORA:
Martins Veículos

COMPRADOR:
{{cliente_nome}}`;

export const contractVariables = [
  "{{cliente_nome}}",
  "{{cliente_cpf}}",
  "{{cliente_rg}}",
  "{{cliente_endereco}}",
  "{{cliente_telefone}}",
  "{{veiculo_marca}}",
  "{{veiculo_modelo}}",
  "{{veiculo_ano}}",
  "{{veiculo_cor}}",
  "{{veiculo_placa}}",
  "{{veiculo_renavam}}",
  "{{veiculo_chassi}}",
  "{{valor_total}}",
  "{{valor_entrada}}",
  "{{valor_parcela}}",
  "{{quantidade_parcelas}}",
  "{{data_primeiro_vencimento}}",
  "{{data_contrato}}",
  "{{nome_loja}}",
  "{{referencia_1_nome}}",
  "{{referencia_1_telefone}}",
  "{{referencia_1_parentesco}}",
  "{{referencia_2_nome}}",
  "{{referencia_2_telefone}}",
  "{{referencia_2_parentesco}}"
];

type RenderInput = {
  customer: Customer;
  vehicle: Vehicle;
  template: string;
  storeName?: string;
};

export function renderContract({ customer, vehicle, template, storeName = "Martins Veículos" }: RenderInput) {
  const replacements: Record<string, string> = {
    "{{cliente_nome}}": customer.full_name || "",
    "{{cliente_cpf}}": customer.cpf || "",
    "{{cliente_rg}}": customer.rg || "",
    "{{cliente_endereco}}": [customer.address, customer.city, customer.state, customer.zip_code].filter(Boolean).join(", "),
    "{{cliente_telefone}}": customer.whatsapp || customer.phone || "",
    "{{veiculo_marca}}": vehicle.brand || "",
    "{{veiculo_modelo}}": vehicle.model || "",
    "{{veiculo_ano}}": [vehicle.manufacture_year, vehicle.model_year].filter(Boolean).join("/"),
    "{{veiculo_cor}}": vehicle.color || "",
    "{{veiculo_placa}}": vehicle.plate || "",
    "{{veiculo_renavam}}": vehicle.renavam || "",
    "{{veiculo_chassi}}": vehicle.chassis || "",
    "{{valor_total}}": money(vehicle.sale_value),
    "{{valor_entrada}}": money(vehicle.down_payment),
    "{{valor_parcela}}": money(vehicle.installment_value),
    "{{quantidade_parcelas}}": String(vehicle.installments_count || ""),
    "{{data_primeiro_vencimento}}": dateBR(vehicle.first_due_date),
    "{{data_contrato}}": format(new Date(), "dd/MM/yyyy"),
    "{{nome_loja}}": storeName,
    "{{referencia_1_nome}}": customer.reference_1_name || "",
    "{{referencia_1_telefone}}": customer.reference_1_phone || "",
    "{{referencia_1_parentesco}}": customer.reference_1_relationship || "",
    "{{referencia_2_nome}}": customer.reference_2_name || "",
    "{{referencia_2_telefone}}": customer.reference_2_phone || "",
    "{{referencia_2_parentesco}}": customer.reference_2_relationship || ""
  };

  return Object.entries(replacements).reduce((content, [variable, value]) => {
    return content.replaceAll(variable, value);
  }, template);
}
