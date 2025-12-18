export type MessageType = "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT";

export type TokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

export type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type CreateUserPayload = {
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  password: string;
  is_active: boolean;
};

export type CustomMessage = {
  id: number;
  title: string;
  content: string | null;
  message_type: MessageType;
  media_name_base64: string | null;
  media_path: string | null;
  user_id: number;
  created_at: string;
  updated_at: string;
};

export type CreateCustomMessagePayload = {
  title: string;
  message_type?: MessageType;
  content?: string | null;
  file_name?: string | null;
  file_data_base64?: string | null;
};

export type MessageFlowStep = {
  id: number;
  step_order: number;
  custom_message: CustomMessage;
  created_at: string;
  updated_at: string;
};

export type MessageFlow = {
  id: number;
  name: string;
  description: string | null;
  instance_name: string;
  steps: MessageFlowStep[];
  created_at: string;
  updated_at: string;
};

export type MessageFlowStepInput = {
  custom_message_id: number;
  order: number;
};

export type CreateMessageFlowPayload = {
  name: string;
  description?: string | null;
  instance_name: string;
  steps: MessageFlowStepInput[];
};

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type CreateEvolutionApiInstancePayload = {
  instance_name: string;
  phone_number: string;
  qr_code: boolean;
  integration_type: string;
  reject_call: boolean;
  msg_call: string;
  ignore_groups: boolean;
  always_online: boolean;
  read_messages: boolean;
  read_status: boolean;
};

export type CreateEvolutionApiInstanceResponse = {
  instance_name: string;
  phone_number: string;
  instance_id: string;
  instance_api_key: string;
  qr_code_pairing_code: string;
  qr_code_code: string;
  qr_code_base_64: string;
};

export type SendInstanceMessagePayload = {
  instance_name: string;
  phone_number: string;
  message?: string | null;
  custom_message_id?: number | null;
  flow_id?: number | null;
};

export type SendInstanceMessageResponse = {
  message: string;
  messages_sent: number;
};

export type GetInstanceConnectionStateResponse = {
  state: string;
};

export type GetConnectionQrCodeResponse = {
  qr_code_pairing_code: string | null;
  qr_code_code: string;
  qr_code_base_64: string;
};

export type HealthResponse = {
  message: string;
  version: string;
  status: string;
};

export type Instance = {
  id: number;
  instance_name: string;
  phone_number: string;
  instance_id: string;
  created_at: string;
  updated_at: string;
};
