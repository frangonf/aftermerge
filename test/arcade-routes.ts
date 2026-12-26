export const routes = [
  {
    id: 'factory',
    miss: 'run',
    recovery: '',
    rounds: ['print run run print', 'print run print print run'],
  },
  { id: 'backstage', miss: 'check', recovery: '', rounds: ['E check', 'E F check', 'B C check'] },
  { id: 'rail', miss: 'send', recovery: '', rounds: ['A send', 'A B send', 'A C send'] },
  {
    id: 'flood',
    miss: 'pulse',
    recovery: 'retry',
    rounds: ['in- pulse', 'out- out- out- pulse pulse', 'in- in- out- pulse pulse pulse pulse'],
  },
  {
    id: 'orbit',
    miss: 'step',
    recovery: 'reset',
    rounds: [
      'hi- hi- step step',
      'lo+ lo+ hi- hi- step step step step',
      'lo+ lo+ hi- hi- step step step',
    ],
  },
]
