import request from '@/utils/http'
import type {
  SessionVO,
  MessageVO,
  SendMessageReq,
  SessionQueryReq,
  PaginatedData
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
