/**
 * Type definitions for the chat application
 */

// Content block types for messages
export interface TextBlock {
  type: 'text';
  text?: string; // From database
  content?: string; // From streaming
}

export interface ThinkingBlock {
  type: 'thinking';
  content: string; // Accumulated thinking content
  isComplete?: boolean; // Whether thinking is done
}

export interface ToolCallBlock {
  type: 'tool_call';
  id: string;
  name: string;
  arguments: string;
  result?: any;
  isStreaming?: boolean;
  requiresApproval?: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  narratorMessages?: string[]; // Narrator messages for this tool call
}

export type ContentBlock = TextBlock | ThinkingBlock | ToolCallBlock;

export interface Message {
  id: string;
  text: string; // Kept for backward compatibility with user messages
  sender: 'user' | 'bot';
  timestamp: Date;
  isStreaming?: boolean;
  contentBlocks?: ContentBlock[]; // New: ordered list of text and tool calls
}

export interface ApiMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface Conversation {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  symbols?: string[]; // Top 3 investment symbols discussed in this conversation
}

export interface TranscriptionResponse {
  success: boolean;
  transcription?: string;
  error?: string;
}

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  date_of_birth: string;
  gender?: 'male' | 'female' | 'prefer_not_to_say';
  country: string;
  timezone?: string;
  terms_accepted: boolean;
  privacy_accepted: boolean;
  terms_accepted_at?: string;
  privacy_accepted_at?: string;
  created_at?: string;
  updated_at?: string;
  // Subscription and request tracking
  subscription_requests?: number;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  subscription_status?: string;
  subscription_plan?: 'basic' | 'pro' | 'enterprise' | string;
  subscription_expires_at?: string;
  // Trading mode - when disabled, AI gives recommendations only
  trading_mode_enabled?: boolean;
}

export interface UserRegistrationData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  date_of_birth: string;
  gender?: 'male' | 'female' | 'prefer_not_to_say';
  country: string;
  timezone: string;
  terms_accepted: boolean;
  privacy_accepted: boolean;
}

