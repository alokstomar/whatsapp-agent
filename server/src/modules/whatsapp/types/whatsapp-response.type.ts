export interface MetaMessageResponse {
  messaging_product: string;
  contacts: Array<{
    input: string;
    wa_id: string;
  }>;
  messages: Array<{
    id: string;
    message_status?: string;
  }>;
}

export interface MetaMediaUploadResponse {
  id: string;
}

export interface MetaMediaDownloadResponse {
  url: string;
  mime_type: string;
  sha256: string;
  file_size: number;
  id: string;
  messaging_product: string;
}

export interface MetaBusinessProfileResponse {
  data: Array<{
    about?: string;
    address?: string;
    description?: string;
    email?: string;
    messaging_product: string;
    profile_picture_url?: string;
    websites?: string[];
    vertical?: string;
  }>;
}
