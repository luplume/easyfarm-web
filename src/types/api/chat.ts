/**
 * 聊天相关类型定义
 */

/**
 * 会话类型
 */
export interface Session {
  id: number | string
  name: string
  avatar: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  isOnline: boolean
  type: 'single' | 'group'
}

/**
 * 聊天消息类型
 */
export interface ChatMessage {
  id: number | string
  sessionId: number | string
  sender: string
  senderId: number | string
  content: string
  time: string
  isMe: boolean
  avatar: string
  type?: 'text' | 'image' | 'file'
}

/**
 * 会话列表查询参数
 */
export interface SessionQuery {
  keyword?: string
  type?: 'single' | 'group' | 'all'
}
