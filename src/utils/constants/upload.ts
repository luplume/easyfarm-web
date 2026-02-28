/**
 * 上传路径常量
 * 用于指定文件上传的存储目录
 */
export const UPLOAD_PATHS = {
  /** 店铺头像上传路径 */
  SHOP_AVATAR: 'shop/avatar',
  /** 商品图片上传路径 */
  PRODUCT_IMAGE: 'product/images',
  /** 用户头像上传路径 */
  USER_AVATAR: 'user/avatar',
  /** 农户认证文件上传路径 */
  FARMER_AUTH: 'farmer/auth',
  /** 富文本编辑器图片上传路径 */
  EDITOR: 'editor',
  /** 通用上传路径 */
  COMMON: 'common'
} as const

/**
 * 上传限制常量
 * 用于文件上传时的校验规则
 */
export const UPLOAD_LIMITS = {
  /** 图片最大文件大小（字节），默认2MB */
  IMAGE_MAX_SIZE: 2 * 1024 * 1024,
  /** 文档最大文件大小（字节），默认10MB */
  DOCUMENT_MAX_SIZE: 10 * 1024 * 1024,
  /** 视频最大文件大小（字节），默认100MB */
  VIDEO_MAX_SIZE: 100 * 1024 * 1024,
  /** 允许上传的图片类型 */
  IMAGE_ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as string[],
  /** 允许上传的文档类型 */
  DOCUMENT_ALLOWED_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ] as string[],
  /** 允许上传的视频类型 */
  VIDEO_ALLOWED_TYPES: ['video/mp4', 'video/webm', 'video/ogg'] as string[],
  /** 单次上传最大文件数量 */
  MAX_FILE_COUNT: 10
} as const

/**
 * 上传错误提示信息常量
 */
export const UPLOAD_ERROR_MESSAGES = {
  /** 文件类型不允许 */
  INVALID_TYPE: '不支持的文件类型',
  /** 文件大小超出限制 */
  EXCEED_SIZE: '文件大小超出限制',
  /** 文件数量超出限制 */
  EXCEED_COUNT: '文件数量超出限制',
  /** 上传失败 */
  UPLOAD_FAILED: '文件上传失败',
  /** 图片大小超出限制 */
  IMAGE_EXCEED_SIZE: '图片大小不能超过 2MB',
  /** 文档大小超出限制 */
  DOCUMENT_EXCEED_SIZE: '文档大小不能超过 10MB',
  /** 视频大小超出限制 */
  VIDEO_EXCEED_SIZE: '视频大小不能超过 100MB',
  /** 只能上传图片 */
  IMAGE_ONLY: '只能上传图片文件',
  /** 只能上传文档 */
  DOCUMENT_ONLY: '只能上传文档文件',
  /** 只能上传视频 */
  VIDEO_ONLY: '只能上传视频文件'
} as const

/**
 * 图片尺寸常量
 * 用于图片裁剪和预览
 */
export const IMAGE_SIZES = {
  /** 店铺头像推荐尺寸 */
  SHOP_AVATAR: { width: 200, height: 200 },
  /** 用户头像推荐尺寸 */
  USER_AVATAR: { width: 200, height: 200 },
  /** 商品封面推荐尺寸 */
  PRODUCT_COVER: { width: 800, height: 800 },
  /** 商品详情图推荐尺寸 */
  PRODUCT_DETAIL: { width: 1200, height: 1200 },
  /** 缩略图尺寸 */
  THUMBNAIL: { width: 100, height: 100 }
} as const
