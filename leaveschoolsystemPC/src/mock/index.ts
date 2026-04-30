import type { MockMethod } from 'vite-plugin-mock'
import { authMocks } from './auth'
import { batchMocks } from './batch'
import { studentMocks } from './student'
import { processMocks, studentProcessMocks } from './process'
import { buildingMocks } from './building'
import { homepageMocks } from './homepage'
import { archiveMocks } from './archive'
import { overviewMocks } from './overview'
import { studentInfoMocks } from './studentInfo'
import { financeMocks } from './finance'
import { completionMocks } from './completion'
import { profileMocks } from './profile'

export default [
  ...authMocks,
  ...batchMocks,
  ...studentMocks,
  ...processMocks,
  ...buildingMocks,
  ...homepageMocks,
  ...archiveMocks,
  ...overviewMocks,
  ...studentInfoMocks,
  ...financeMocks,
  ...completionMocks,
  ...studentProcessMocks,
  ...profileMocks
] as MockMethod[]
