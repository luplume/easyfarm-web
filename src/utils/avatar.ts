import avatar1 from '@/assets/images/avatar/avatar1.png'
import avatar2 from '@/assets/images/avatar/avatar2.png'
import avatar3 from '@/assets/images/avatar/avatar3.png'
import avatar4 from '@/assets/images/avatar/avatar4.png'
import avatar5 from '@/assets/images/avatar/avatar5.png'
import avatar6 from '@/assets/images/avatar/avatar6.png'
import avatar7 from '@/assets/images/avatar/avatar7.png'
import avatar8 from '@/assets/images/avatar/avatar8.png'
import avatar9 from '@/assets/images/avatar/avatar9.png'
import avatar10 from '@/assets/images/avatar/avatar10.png'
import avatar11 from '@/assets/images/avatar/avatar11.png'
import avatar12 from '@/assets/images/avatar/avatar12.png'
import avatar13 from '@/assets/images/avatar/avatar13.png'
import avatar14 from '@/assets/images/avatar/avatar14.png'
import avatar15 from '@/assets/images/avatar/avatar15.png'
import avatar16 from '@/assets/images/avatar/avatar16.png'

const SYSTEM_AVATARS: Record<string, string> = {
  '/avatar/avatar1.png': avatar1,
  '/avatar/avatar2.png': avatar2,
  '/avatar/avatar3.png': avatar3,
  '/avatar/avatar4.png': avatar4,
  '/avatar/avatar5.png': avatar5,
  '/avatar/avatar6.png': avatar6,
  '/avatar/avatar7.png': avatar7,
  '/avatar/avatar8.png': avatar8,
  '/avatar/avatar9.png': avatar9,
  '/avatar/avatar10.png': avatar10,
  '/avatar/avatar11.png': avatar11,
  '/avatar/avatar12.png': avatar12,
  '/avatar/avatar13.png': avatar13,
  '/avatar/avatar14.png': avatar14,
  '/avatar/avatar15.png': avatar15,
  '/avatar/avatar16.png': avatar16
}

export function getAvatarUrl(avatarPath: string | undefined): string {
  if (!avatarPath) {
    return avatar1
  }

  if (SYSTEM_AVATARS[avatarPath]) {
    return SYSTEM_AVATARS[avatarPath]
  }

  return avatarPath
}

export function isSystemAvatar(avatarPath: string | undefined): boolean {
  if (!avatarPath) return false
  return avatarPath.startsWith('/avatar/')
}

export { avatar1 as DEFAULT_AVATAR }
