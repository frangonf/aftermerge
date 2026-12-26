// A minimal model of the observed shortcut call. Only fields used in the story
// are represented. The parcel service and its response are fictional.
export const versions = ['refactor', 'forward', 'original'] as const
export type Version = (typeof versions)[number]
export const stations = ['Client', 'HTTP library', 'Server']
export const phases = ['Compose', 'Merge', 'Send', 'Receive', 'Result']
export const urls = {
  refactor: 'https://github.com/axios/axios/pull/2844',
  report: 'https://github.com/axios/axios/issues/3220',
  tests: 'https://github.com/axios/axios/issues/3220#issuecomment-691517681',
  fix: 'https://github.com/axios/axios/pull/3282',
  release: 'https://github.com/axios/axios/releases/tag/v0.21.0',
}

type Body = { ids: number[] }
type Config = { data?: Body; method?: string; url?: string }
export function trace(version: Version, ids = [41, 42], stampedIds?: number[]) {
  const config: Config = { data: { ids: [...ids] } }
  const options: Config = { method: 'DELETE', url: '/parcels' }
  // The stamp is a fictional player intervention: freeze one slip into the shortcut.
  if (version === 'forward') options.data = stampedIds ? { ids: [...stampedIds] } : config.data
  // The refactored merger reads data exclusively from the second argument.
  const result = version === 'original' ? { ...config, ...options } : { ...options }
  const body = JSON.stringify(result.data)
  const received: Body | undefined = body ? JSON.parse(body) : undefined
  const queue = [41, 42, 43].filter((id) => !received?.ids.includes(id))
  return { config, options, result, body, received, queue }
}
