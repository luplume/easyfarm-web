import request from '@/utils/http'

export function fetchGetTraceList(params: Api.Trace.TraceSearchParams) {
  return request.get<Api.Trace.TraceList>({
    url: '/api/traces',
    params
  })
}

export function fetchGetTraceById(id: number) {
  return request.get<Api.Trace.TraceDetail>({
    url: `/api/traces/${id}`
  })
}

export function fetchGetTraceByCode(traceCode: string) {
  return request.get<Api.Trace.TraceResultData>({
    url: `/api/traces/code/${traceCode}`
  })
}

export function fetchAddTrace(params: Api.Trace.TraceAddParams) {
  return request.post({
    url: '/api/traces',
    params
  })
}

export function fetchUpdateTrace(id: number, params: Api.Trace.TraceUpdateParams) {
  return request.put({
    url: `/api/traces/${id}`,
    params
  })
}

export function fetchDeleteTrace(id: number) {
  return request.del({
    url: `/api/traces/${id}`
  })
}

export function fetchSubmitTraceAudit(id: number) {
  return request.post({
    url: `/api/traces/${id}/submit`
  })
}

export function fetchAuditTrace(params: { id: number; auditStatus: number; auditRemark?: string }) {
  return request.put({
    url: `/api/traces/${params.id}/audit`,
    params: {
      auditStatus: params.auditStatus,
      auditRemark: params.auditRemark
    }
  })
}
