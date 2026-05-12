import request from '@/utils/http'
import { UPLOAD_PATHS } from '@/utils/constants'
import type {
  FileUploadResult,
  WangEditorUploadResult,
  UploadFileParams,
  UploadBatchParams,
  DeleteFileParams
} from '@/types/api/upload'

export function fetchUploadFile(params: UploadFileParams) {
  const formData = new FormData()
  formData.append('file', params.file)
  formData.append('directory', params.directory ?? UPLOAD_PATHS.COMMON)
  return request.post<FileUploadResult>({
    url: '/api/upload',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function fetchUploadImage(params: UploadFileParams) {
  const formData = new FormData()
  formData.append('file', params.file)
  formData.append('directory', params.directory ?? UPLOAD_PATHS.COMMON)
  return request.post<FileUploadResult>({
    url: '/api/upload/image',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function fetchUploadWangEditor(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<WangEditorUploadResult>({
    url: '/api/upload/wang-editor',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function fetchUploadBatch(params: UploadBatchParams) {
  const formData = new FormData()
  params.files.forEach((file) => {
    formData.append('files', file)
  })
  formData.append('directory', params.directory ?? UPLOAD_PATHS.COMMON)
  return request.post<FileUploadResult[]>({
    url: '/api/upload/batch',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function fetchDeleteFile(params: DeleteFileParams) {
  return request.del<void>({
    url: '/api/upload',
    params: { fileUrl: params.fileUrl }
  })
}

export function uploadImage(formData: FormData) {
  return request.post<FileUploadResult>({
    url: '/api/upload/image',
    params: formData
  })
}
