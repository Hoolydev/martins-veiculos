export type ContractStatus = "ativo" | "quitado" | "vencido" | "cancelado";
export type InstallmentStatus = "pendente" | "paga" | "vencida";
export type ScannedContractStatus = "ativo" | "quitado" | "vencido" | "cancelado";
export type NotificationType = "amanha" | "hoje" | "vencida";

export type Customer = {
  id: string;
  full_name: string;
  cpf: string | null;
  rg: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  reference_1_name: string | null;
  reference_1_phone: string | null;
  reference_1_relationship: string | null;
  reference_2_name: string | null;
  reference_2_phone: string | null;
  reference_2_relationship: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Vehicle = {
  id: string;
  customer_id: string;
  brand: string;
  model: string;
  manufacture_year: number | null;
  model_year: number | null;
  color: string | null;
  plate: string | null;
  renavam: string | null;
  chassis: string | null;
  mileage: number | null;
  sale_value: number;
  down_payment: number;
  financed_value: number;
  installments_count: number;
  installment_value: number;
  first_due_date: string;
  due_day: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Contract = {
  id: string;
  customer_id: string;
  vehicle_id: string;
  contract_number: string;
  template_content: string;
  rendered_content: string;
  total_value: number;
  down_payment: number;
  financed_value: number;
  installments_count: number;
  status: ContractStatus;
  signed_at: string | null;
  next_due_date: string | null;
  created_at: string;
  updated_at: string;
};

export type ContractTemplate = {
  id: string;
  name: string;
  content: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export type Installment = {
  id: string;
  contract_id: string;
  customer_id: string;
  vehicle_id: string;
  installment_number: number;
  amount: number;
  due_date: string;
  paid_at: string | null;
  status: InstallmentStatus;
  notes: string | null;
  receipt_url: string | null;
  created_at: string;
  updated_at: string;
};

export type ScannedContract = {
  id: string;
  customer_id: string | null;
  file_url: string;
  file_name: string;
  file_type: string;
  manual_due_date: string | null;
  manual_amount: number | null;
  status: ScannedContractStatus;
  notes: string | null;
  ocr_text: string | null;
  created_at: string;
  updated_at: string;
};

export type CustomerWithRelations = Customer & {
  vehicles?: Vehicle[];
  contracts?: Contract[];
  installments?: Installment[];
  scanned_contracts?: ScannedContract[];
};

export type ContractWithRelations = Contract & {
  customers?: Customer | null;
  vehicles?: Vehicle | null;
  installments?: Installment[];
};
