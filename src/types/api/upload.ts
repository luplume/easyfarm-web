/**
 * 文件上传类型模块
 *
 * @module types/api/upload
 */

/** 文件上传结果 */
export interface FileUploadResult {
  /** 文件访问URL */
  url: string
  /** 原始文件名 */
  filename: string
  /** 文件大小(字节) */
  size: number
}

/** wang-editor上传结果 */
export interface WangEditorUploadResult {
  /** 错误码，0表示成功 */
  errno: number
  /** 上传数据 */
  data: {
    /** 文件URL */
    url: string
    /** 文件描述 */
    alt: string
  }
}

/** 单文件上传参数 */
export interface UploadFileParams {
  /** 上传的文件 */
  file: File
  /** 存储目录 */
  directory?: string
}

/** 批量文件上传参数 */
export interface UploadBatchParams {
  /** 上传的文件数组 */
  files: File[]
  /** 存储目录 */
  directory?: string
}

/** 删除文件参数 */
export interface DeleteFileParams {
  /** 要删除的文件URL */
  fileUrl: string
}
