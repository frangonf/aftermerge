import { test } from 'node:test'
import assert from 'node:assert/strict'
import { games } from '../arcade/games.ts'
import { routes } from './arcade-routes.ts'

test('every cartridge has its own advisory and patch', () => {
  assert.deepEqual(
    games.map((game) => game.id),
    routes.map((route) => route.id),
  )
  for (const field of ['ref', 'patch', 'cve'])
    assert.equal(new Set(games.map((game) => game[field])).size, 5)
})
for (const { id, miss, recovery, rounds } of routes) {
  test(id + ' shows a consequence, recovers and completes every round', () => {
    const entry = games.find((game) => game.id === id)
    const game = entry.make()
    const fresh = game.read()
    assert.equal(fresh.total, rounds.length)
    assert.equal(fresh.won, false)
    game.act('next')
    assert.equal(game.read().stage, 1)
    game.act(miss)
    assert.equal(game.read().mood, 'bad', game.read().status)
    assert.notEqual(game.read().scene, fresh.scene)
    assert.equal(game.read().won, false)
    if (recovery) game.act(recovery)
    for (const [index, steps] of rounds.entries()) {
      if (index) game.act('next')
      assert.equal(game.read().stage, index + 1)
      for (const action of steps.split(' ')) {
        const board = game.read()
        assert.ok(
          board.controls.includes('data-do="' + action + '"'),
          action + ' unavailable in ' + board.title + ' ' + board.status,
        )
        game.act(action)
      }
      const result = game.read()
      assert.equal(result.mood, 'good', result.status)
      assert.equal(result.won, index === rounds.length - 1)
    }
    assert.equal(entry.make().read().stage, 1)
    assert.equal(entry.make().read().won, false)
  })
}
