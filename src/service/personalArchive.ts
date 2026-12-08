import { isAxiosError } from 'axios'
import {
  getPersonalArchiveApi,
  savePersonalArchiveApi,
  type PersonalArchiveEducationDTO,
  type PersonalArchiveVO,
  type SavePersonalArchiveDTO,
} from '@/api/personal-archive'
import type { Basic, Education } from '@/types/resume'
import { storage } from '@/utils/storage'
import { generateUUID } from '@/utils/uuid'

export type PersonalArchiveBasic = Pick<
  Basic,
  'name' | 'position' | 'phone' | 'email' | 'address'
>

export interface PersonalArchive {
  basic: PersonalArchiveBasic
  educations: Education[]
  skills: string
  version: number
  updatedAt: number | null
}

interface LegacyPersonalArchive {
  basic?: Partial<PersonalArchiveBasic> | null
  educations?: Array<Partial<Education>> | null
  skills?: string | null
}

const getLegacyStorageKey = (userId: number) => `personal-archive:${userId}`

const createEmptyArchive = (): PersonalArchive => ({
  basic: {
    name: '',
    position: '',
    phone: '',
    email: '',
    address: '',
  },
  educations: [],
  skills: '',
  version: 0,
  updatedAt: null,
})

const toText = (value: string | null | undefined) => value ?? ''

const mapEducation = (
  education: PersonalArchiveEducationDTO | Partial<Education>,
): Education => ({
  id: education.id || generateUUID(),
  school: toText(education.school),
  major: toText(education.major),
  degree: toText(education.degree),
  dateRange: toText(education.dateRange),
  gpa: toText(education.gpa),
  description: toText(education.description),
  visible: true,
})

const parseTimestamp = (value: string | null): number | null => {
  if (!value) return null
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? null : timestamp
}

const mapResponse = (response: PersonalArchiveVO): PersonalArchive => {
  const empty = createEmptyArchive()
  return {
    basic: {
      name: toText(response.basic?.name),
      position: toText(response.basic?.position),
      phone: toText(response.basic?.phone),
      email: toText(response.basic?.email),
      address: toText(response.basic?.address),
    },
    educations: Array.isArray(response.educations)
      ? response.educations.map(mapEducation)
      : [],
    skills: toText(response.skills),
    version: response.version ?? empty.version,
    updatedAt: parseTimestamp(response.updatedAt),
  }
}

const toSaveDTO = (archive: PersonalArchive): SavePersonalArchiveDTO => ({
  basic: { ...archive.basic },
  educations: archive.educations.map(item => ({
    id: item.id,
    school: item.school,
    major: item.major,
    degree: item.degree,
    dateRange: item.dateRange,
    gpa: item.gpa,
    description: item.description,
  })),
  skills: archive.skills,
  version: archive.version,
})

const mapLegacyArchive = (legacy: LegacyPersonalArchive): PersonalArchive => {
  const empty = createEmptyArchive()
  const archive: PersonalArchive = {
    ...empty,
    basic: { ...empty.basic, ...legacy.basic },
    educations: Array.isArray(legacy.educations)
      ? legacy.educations.map(mapEducation)
      : [],
    skills: toText(legacy.skills),
  }
  return archive
}

const hasArchiveContent = (archive: PersonalArchive) =>
  Object.values(archive.basic).some(value => value.trim().length > 0) ||
  archive.educations.length > 0 ||
  archive.skills.trim().length > 0

const getLegacyArchive = (userId: number) => {
  const legacy = storage.get<LegacyPersonalArchive>(getLegacyStorageKey(userId))
  return legacy ? mapLegacyArchive(legacy) : null
}

/**
 * Load the cloud archive. If a previous client version has local-only data and
 * the cloud resource has never been saved, migrate that data on the first read.
 */
export const getPersonalArchive = async (
  userId: number,
): Promise<PersonalArchive> => {
  const response = await getPersonalArchiveApi()
  const archive = mapResponse(response)

  if (archive.version !== 0) return archive

  const legacyArchive = getLegacyArchive(userId)
  if (!legacyArchive || !hasArchiveContent(legacyArchive)) return archive

  try {
    const migrated = await savePersonalArchiveApi(toSaveDTO(legacyArchive))
    return mapResponse(migrated)
  } catch (error) {
    // Another tab may have completed the first save after our GET.
    const latest = await getPersonalArchiveApi()
    if (latest.version > 0) return mapResponse(latest)
    throw error
  }
}

export const savePersonalArchive = async (
  archive: PersonalArchive,
): Promise<PersonalArchive> => {
  const response = await savePersonalArchiveApi(toSaveDTO(archive))
  return mapResponse(response)
}

export const getPersonalArchiveErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    if (!error.response || error.response.status >= 500) return fallback
    return error.response.data?.message || fallback
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export const isPersonalArchiveConflict = (error: unknown): boolean =>
  error instanceof Error && error.message.includes('个人档案已更新')
