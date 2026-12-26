import { test } from 'node:test'
import assert from 'node:assert/strict'
import { trace, versions } from '../case.ts'
test('the shortcut preserves the method and path in all versions', () => {
  for (const version of versions) {
    const t = trace(version)
    assert.equal(t.result.method, 'DELETE')
    assert.equal(t.result.url, '/parcels')
    assert.deepEqual(t.config.data.ids, [41, 42])
  }
})
test('new merge policy without forwarding loses the request body', () => {
  const t = trace('refactor')
  assert.equal(t.body, undefined)
  assert.equal(t.received, undefined)
  assert.deepEqual(t.queue, [41, 42, 43])
})
test('forwarding restores the old outcome without removing parcel 43', () => {
  for (const version of ['original', 'forward']) {
    const t = trace(version)
    assert.equal(t.body, '{"ids":[41,42]}')
    assert.deepEqual(t.received.ids, [41, 42])
    assert.deepEqual(t.queue, [43])
  }
})

test('every two-parcel selection survives copying, including a different second order', () => {
  const ids = [41, 42, 43]
  for (const a of ids)
    for (const b of ids) {
      if (a === b) continue
      const order = [a, b]
      const next = ids.filter((id) => id !== a)
      assert.deepEqual(trace('refactor', order).queue, ids)
      assert.deepEqual(
        trace('forward', order).queue,
        ids.filter((id) => !order.includes(id)),
      )
      assert.deepEqual(trace('forward', order, order).received.ids, order)
      assert.deepEqual(trace('forward', next, order).received.ids, order)
      assert.notDeepEqual(trace('forward', next, order).queue, [a])
      assert.deepEqual(trace('forward', next).queue, [a])
    }
})
