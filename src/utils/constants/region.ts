import type { CascaderOption } from 'element-plus'
import {
  regionData as chinaRegionData,
  provinceAndCityData,
  codeToText,
  pcaTextArr
} from 'element-china-area-data'

export interface RegionOption extends CascaderOption {
  value: string
  label: string
  children?: RegionOption[]
}

export { chinaRegionData, provinceAndCityData, codeToText, pcaTextArr }

export const regionData = chinaRegionData as RegionOption[]

export function getRegionNameByCode(code: string): string {
  return codeToText[code] || ''
}

export function findRegionCodeByName(
  provinceName: string,
  cityName: string,
  districtName: string
): string[] {
  for (const province of regionData) {
    if (province.label === provinceName) {
      if (province.children) {
        for (const city of province.children) {
          if (city.label === cityName) {
            if (city.children) {
              for (const district of city.children) {
                if (district.label === districtName) {
                  return [province.value, city.value, district.value]
                }
              }
            }
            return [province.value, city.value]
          }
        }
      }
      return [province.value]
    }
  }
  return []
}

export function convertCodesToNames(codes: string[]): {
  province: string
  city: string
  district: string
} {
  return {
    province: codes[0] ? codeToText[codes[0]] || '' : '',
    city: codes[1] ? codeToText[codes[1]] || '' : '',
    district: codes[2] ? codeToText[codes[2]] || '' : ''
  }
}
