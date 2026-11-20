import { ElectronAPI } from '@electron-toolkit/preload'
import { KyoaApi } from '../shared/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: KyoaApi
  }
}
