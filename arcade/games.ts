import { factory } from './factory.ts'
import { backstage } from './backstage.ts'
import { orbit } from './orbit.ts'
import { rail } from './rail.ts'
import { flood } from './flood.ts'

export const games = [
  {
    id: 'factory',
    name: 'Bot Factory',
    make: factory,
    studio: 'React',
    hue: '#ff9c54',
    bridge: 'The robot is the server. Only a trusted order should make it act.',
    teaser: 'Sort artwork from robot orders.',
    type: 'Remote code execution',
    cve: '2025-55182',
    date: 'Dec 2025',
    ref: 'fv66-9v8q-g76r',
    patch: 'https://github.com/react/react/pull/35277',
    credit: 'React PR #35277',
    story:
      'React Server Components had a critical vulnerability in how the server decoded requests. Untrusted input could lead to code running on the server.',
    connection:
      'A visitor can write “WAVE” on a card. Only the crew can order the arm to wave. The factory models why a decoder must keep incoming data separate from trusted instructions.',
    lesson: 'Keep untrusted input as data, including nested content.',
  },
  {
    id: 'backstage',
    name: 'Backstage',
    make: backstage,
    studio: 'marimo',
    hue: '#ff73bc',
    bridge: 'The sound desk stands for a terminal. Every way in needs a sign-in check.',
    teaser: 'Protect the sound desk at a rooftop gig.',
    type: 'Remote code execution',
    cve: '2026-39987',
    date: 'Apr 2026',
    ref: '2679-6mx9-h9xc',
    patch: 'https://github.com/marimo-team/marimo/pull/9098',
    credit: 'marimo PR #9098',
    story:
      'A missing authentication check in marimo exposed a privileged terminal function. The maintainers added authentication to that route.',
    connection:
      'You can keep the dance floor open while checking every entrance to the sound desk. A single unguarded approach still gives a visitor control of the show.',
    lesson: 'Check identity at every privileged entry point.',
  },
  {
    id: 'rail',
    name: 'Switchyard',
    make: rail,
    studio: 'node-tar',
    hue: '#a9f474',
    bridge: 'The fenced yard is a folder. A file link can take a detour beyond its boundary.',
    teaser: 'Keep freight inside the fenced yard.',
    type: 'Directory escape',
    cve: '2026-140247',
    date: 'Nov 2026',
    ref: 'gvrf-jx37-rjv5',
    patch: 'https://github.com/isaacs/node-tar/commit/23b368128b6cf7d4c26f2e302c0e4a82f70a6e3d',
    credit: 'node-tar commit 23b3681',
    story:
      'The archive extraction library could create a symbolic link pointing beyond the chosen folder. The fix rejects link destinations that could escape that boundary.',
    connection:
      'The colored tracks reveal where the train actually ends up. Checking only the first switch misses a later detour. The yard fence stands for the extraction folder.',
    lesson: 'Validate the final destination after every redirection.',
  },
  {
    id: 'flood',
    name: 'Flood Control',
    make: flood,
    studio: 'Axios',
    hue: '#52e6fa',
    bridge: 'Water is data. The gates limit how much a request sends and a response brings back.',
    teaser: 'Balance a reservoir through three storms.',
    type: 'Resource exhaustion',
    cve: '2026-44488',
    date: 'May 2026',
    ref: '777c-7fjr-54vf',
    patch: 'https://github.com/axios/axios/pull/10795',
    credit: 'Axios PR #10795',
    story:
      'The Axios fetch adapter did not enforce configured size limits on requests and responses. Applications relying on those limits could consume excessive resources.',
    connection:
      'The lake is a finite budget. The inlet and outlet represent the two directions of data transfer. The gates have to apply the chosen limits throughout the storm.',
    lesson: 'Enforce both incoming and outgoing limits in each implementation.',
  },
  {
    id: 'orbit',
    name: 'Orbit Lock',
    make: orbit,
    studio: 'n8n',
    hue: '#c4a0ff',
    bridge:
      'The tape is a workflow. Its author can direct the rover, but the station sets the limits.',
    teaser: 'Contain a rover on a runaway mission.',
    type: 'Remote code execution',
    cve: '2026-1470',
    date: 'Jan 2026',
    ref: '5xrp-6693-jjx9',
    patch: 'https://github.com/n8n-io/n8n/commit/30383d86139f3279a698df8d229eadfefe8627f4',
    credit: 'n8n commit 30383d8',
    story:
      'In n8n, workflow expressions from signed-in users could run with insufficient isolation from the underlying runtime. This could lead to code execution with the service’s privileges.',
    connection:
      'The rover follows a crew member’s tape. Permission to assign work still leaves the station’s core off limits. Your fences enforce the limit even when a move runs long.',
    lesson: 'Constrain what an authorized workflow can reach.',
  },
]
export type Entry = (typeof games)[number]
