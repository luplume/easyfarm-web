/**
 * 聊天相关类型定义
 */

/**
 * 会话VO
 */
export interface SessionVO {
  id: number
  targetId: number
  targetType: string
  targetName: string
  targetAvatar: string
  lastMessage: string
  lastMessageType?: number
  lastMessageTime: string
  unreadCount: number
  pendingOrderCount?: number
  createdTime: string
}

/**
 * 消息VO
 */
export interface MessageVO {
  id: number
  sessionId: number
  senderId: number
  senderType: string
  senderName: string
  senderAvatar: string
  receiverId: number
  receiverType: string
  content: string
  msgType: number
  extraData: string
  status: number
  isSelf: boolean
  createdTime: string
}

/**
 * 发送消息请求
 */
export interface SendMessageReq {
  receiverId: number
  receiverType: string
  content: string
  msgType?: number
  extraData?: string
  senderType?: string
}

/**
 * 会话查询请求
 */
export interface SessionQueryReq {
  current?: number
  size?: number
  currentIdentityType?: string
}

/**
 * 分页数据
 */
export interface PaginatedData<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}
