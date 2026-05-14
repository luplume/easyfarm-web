import request from '@/utils/http'
import type {
  SessionVO,
  MessageVO,
  SendMessageReq,
  SessionQueryReq,
  PaginatedData,
  AiChatReq
} from '@/types/api/chat'

/**
 * 获取会话列表
 */
export function getSessionList(params?: SessionQueryReq) {
  return request.get<PaginatedData<SessionVO>>({
    url: '/api/sessions',
    params
  })
}

/**
 * 获取会话详情
 */
export function getSessionDetail(sessionId: number, currentIdentityType?: string) {
  return request.get<SessionVO>({
    url: `/api/sessions/${sessionId}`,
    params: currentIdentityType ? { currentIdentityType } : undefined
  })
}

/**
 * 获取消息列表
 */
export function getMessageList(
  sessionId: number,
  current: number = 1,
  size: number = 50,
  currentIdentityType?: string
) {
  const params: Record<string, any> = { current, size }
  if (currentIdentityType) {
    params.currentIdentityType = currentIdentityType
  }
  return request.get<PaginatedData<MessageVO>>({
    url: `/api/sessions/${sessionId}/messages`,
    params
  })
}

/**
 * 发送消息
 */
export function sendMessage(data: SendMessageReq) {
  return request.post<number>({
    url: '/api/sessions/send',
    params: data
  })
}

/**
 * 标记已读
 */
export function markAsRead(sessionId: number, currentIdentityType?: string) {
  return request.put<void>({
    url: `/api/sessions/${sessionId}/read`,
    params: currentIdentityType ? { currentIdentityType } : undefined
  })
}

/**
 * 获取未读消息数
 */
export function getUnreadCount(currentIdentityType?: string) {
  return request.get<number>({
    url: '/api/sessions/unread-count',
    params: currentIdentityType ? { currentIdentityType } : undefined
  })
}

/**
 * 删除会话
 */
export function deleteSession(sessionId: number, currentIdentityType?: string) {
  return request.del<void>({
    url: `/api/sessions/${sessionId}`,
    params: currentIdentityType ? { currentIdentityType } : undefined
  })
}

/**
 * 撤回消息
 */
export function recallMessage(messageId: number, currentIdentityType?: string) {
  return request.put<void>({
    url: `/api/sessions/messages/${messageId}/recall`,
    params: currentIdentityType ? { currentIdentityType } : undefined
  })
}

/**
 * 获取或创建AI客服会话
 */
export function getAiServiceSession(currentIdentityType?: string) {
  return request.get<SessionVO>({
    url: '/api/ai/service/session',
    params: currentIdentityType ? { currentIdentityType } : undefined
  })
}

/**
 * 发送AI客服消息
 */
export function sendAiServiceMessage(data: AiChatReq) {
  return request.post<number>({
    url: '/api/ai/service/send',
    params: data
  })
}

export function triggerFarmerAutoReply(sessionId: number) {
  return request.post<string>({
    url: '/api/ai/farmer/auto-reply',
    params: { sessionId }
  })
}

/**
 * 转接人工客服
 */
export function transferToHuman(sessionId: number, currentIdentityType?: string) {
  return request.post<void>({
    url: `/api/sessions/${sessionId}/transfer-human`,
    params: currentIdentityType ? { currentIdentityType } : undefined
  })
}
