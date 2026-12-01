import { get, put } from '@/utils/request'

export interface PersonalArchiveBasicDTO {
  name: string | null
  position: string | null
  phone: string | null
  email: string | null
  address: string | null
}

export interface PersonalArchiveEducationDTO {
  id: string | null
  school: string | null
  major: string | null
  degree: string | null
  dateRange: string | null
  gpa: string | null
  description: string | null
}

export interface PersonalArchiveVO {
  basic: PersonalArchiveBasicDTO
  educations: PersonalArchiveEducationDTO[]
  skills: string | null
  version: number
  createdAt: string | null
  updatedAt: string | null
}

export interface SavePersonalArchiveDTO {
  basic: PersonalArchiveBasicDTO
  educations: PersonalArchiveEducationDTO[]
  skills: string
  version: number
}

export function getPersonalArchiveApi(): Promise<PersonalArchiveVO> {
  return get<PersonalArchiveVO>('/user/personal-archive', undefined, {
    silent: true,
  })
}

export function savePersonalArchiveApi(
  dto: SavePersonalArchiveDTO,
): Promise<PersonalArchiveVO> {
  return put<PersonalArchiveVO>('/user/personal-archive', dto, {
    silent: true,
  })
}
