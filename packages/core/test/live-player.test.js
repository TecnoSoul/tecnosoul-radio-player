import { test, beforeEach, afterEach, mock } from 'node:test'
import assert from 'node:assert/strict'
import { LivePlayer, reconnectDelay } from '../src/index.js'

class FakeAudio extends EventTarget {
  paused = true
  ended = false
  error = null
  currentTime = 0
  src = ''
  loads = []
  playError = null

  load() {
    if (this.src) this.loads.push(this.src)
  }
  play() {
    this.paused = false
    return this.playError ? Promise.reject(this.playError) : Promise.resolve()
  }
  pause() {
    this.paused = true
  }
  removeAttribute() {
    this.src = ''
  }
  fire(type) {
    this.dispatchEvent(new Event(type))
  }
}

const URL_A = 'https://example.com/a'
const URL_B = 'https://example.com/b'
let players

function create() {
  const audio = new FakeAudio()
  const player = new LivePlayer({ audio })
  players.push(player)
  return { audio, player }
}

beforeEach(() => {
  players = []
  mock.timers.enable({ apis: ['setTimeout'] })
})
afterEach(() => {
  players.forEach((p) => p.stop())
  mock.timers.reset()
})

test('backoff grows up to 30 s, and waits 60 s while offline', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 50].map((n) => reconnectDelay(n)), [
    1000, 2000, 4000, 8000, 16000, 30000, 30000,
  ])
  assert.equal(reconnectDelay(1, false), 60000)
})

test('play and stop: stopping closes the connection', () => {
  const { audio, player } = create()
  player.play(URL_A)
  assert.equal(player.state, 'loading')
  audio.fire('playing')
  assert.equal(player.state, 'playing')
  player.toggle(URL_A)
  assert.equal(player.state, 'idle')
  assert.equal(audio.src, '')
})

test('starting a player stops another that is playing', () => {
  const a = create()
  const b = create()
  a.player.play(URL_A)
  a.audio.fire('playing')
  b.player.play(URL_B)
  assert.equal(a.player.active, false)
  assert.equal(a.audio.src, '')
  assert.equal(b.player.active, true)
})

test('starting a player stops another that is still connecting', () => {
  const a = create()
  const b = create()
  a.player.play(URL_A)
  b.player.play(URL_B)
  a.audio.fire('playing') // late event from the discarded connection
  assert.equal(a.player.state, 'idle')
})

test('a stream that already sounded is retried forever', () => {
  const { audio, player } = create()
  player.play(URL_A)
  audio.fire('playing')
  for (let i = 0; i < 40; i++) {
    audio.fire('error')
    assert.equal(player.state, 'reconnecting')
    mock.timers.tick(30000)
  }
  assert.equal(audio.loads.length, 41)
  audio.fire('playing')
  assert.equal(player.state, 'playing')
  assert.equal(player.attempts, 0)
})

test('a stream that never sounded gives up after 3 retries', () => {
  const { audio, player } = create()
  player.play(URL_A)
  for (let i = 0; i < 4; i++) {
    audio.fire('error')
    mock.timers.tick(30000)
  }
  assert.equal(player.state, 'error')
  assert.equal(player.active, false)
  assert.equal(audio.loads.length, 4)
})

test('several signals of the same drop count as one attempt', () => {
  const { audio, player } = create()
  player.play(URL_A)
  audio.fire('playing')
  audio.fire('ended')
  audio.fire('error')
  assert.equal(player.attempts, 1)
})

test('a silent stall reconnects after 15 s, unless time keeps advancing', () => {
  const { audio, player } = create()
  player.play(URL_A)
  audio.fire('playing')
  audio.fire('stalled')
  audio.currentTime = 5
  audio.fire('timeupdate')
  mock.timers.tick(15000)
  assert.equal(player.state, 'playing')
  audio.fire('waiting')
  mock.timers.tick(15000)
  assert.equal(player.state, 'reconnecting')
})

test('an attempt that hangs without an error is retried', () => {
  const { audio, player } = create()
  player.play(URL_A)
  mock.timers.tick(20000)
  assert.equal(player.attempts, 1)
  mock.timers.tick(1000)
  assert.equal(audio.loads.length, 2)
})

test('stopping while reconnecting cancels the retry', () => {
  const { audio, player } = create()
  player.play(URL_A)
  audio.fire('playing')
  audio.fire('error')
  player.stop()
  mock.timers.tick(120000)
  assert.equal(audio.loads.length, 1)
  assert.equal(player.state, 'idle')
})

test('an outside pause keeps the source; the pause that precedes `ended` is a drop', () => {
  const { audio, player } = create()
  player.play(URL_A)
  audio.fire('playing')
  audio.paused = true
  audio.ended = true
  audio.fire('pause')
  audio.fire('ended')
  assert.equal(player.state, 'reconnecting')
  audio.ended = false
  audio.fire('pause')
  assert.equal(player.state, 'paused')
  assert.equal(player.active, false)
  assert.equal(audio.src, URL_A)
})

test('an outside pause during a drop cancels the reconnection', () => {
  const { audio, player } = create()
  player.play(URL_A)
  audio.fire('playing')
  audio.error = { code: 2 }
  audio.fire('error')
  audio.paused = true
  audio.fire('pause')
  mock.timers.tick(120000)
  assert.equal(player.state, 'idle')
  assert.equal(audio.loads.length, 1)
})

function interrupted() {
  const created = create()
  created.player.play(URL_A)
  created.audio.fire('playing')
  created.audio.paused = true
  created.audio.fire('pause')
  return created
}

function resumeFromBrowser(audio) {
  audio.paused = false
  audio.fire('play')
}

test('when the browser resumes, the player connects again', () => {
  const { audio, player } = interrupted()
  mock.timers.tick(10000)
  resumeFromBrowser(audio)
  assert.equal(player.state, 'reconnecting')
  assert.equal(audio.loads.length, 2)
  audio.fire('play') // the one of our own play()
  audio.fire('playing')
  assert.equal(player.state, 'playing')
  assert.equal(audio.loads.length, 2)
})

test('a resume that is not allowed waits, paused, for a visible page', async () => {
  const listeners = {}
  globalThis.document = {
    visibilityState: 'hidden',
    addEventListener: (type, fn) => (listeners[type] = fn),
    removeEventListener: (type) => delete listeners[type],
  }
  try {
    const { audio, player } = interrupted()
    audio.playError = Object.assign(new Error(), { name: 'NotAllowedError' })
    resumeFromBrowser(audio)
    await Promise.resolve()
    await Promise.resolve()
    assert.equal(player.state, 'paused')
    audio.playError = null
    document.visibilityState = 'visible'
    listeners.visibilitychange()
    assert.equal(player.state, 'reconnecting')
    assert.equal(audio.loads.length, 3)
    player.stop()
  } finally {
    delete globalThis.document
  }
})

test('coming back to the page does not undo a pause that nobody resumed', () => {
  const listeners = {}
  globalThis.document = {
    visibilityState: 'visible',
    addEventListener: (type, fn) => (listeners[type] = fn),
    removeEventListener: (type) => delete listeners[type],
  }
  try {
    const { audio, player } = interrupted()
    listeners.visibilitychange()
    assert.equal(player.state, 'paused')
    assert.equal(audio.loads.length, 1)
    player.stop()
  } finally {
    delete globalThis.document
  }
})

test('`playing` without time advancing is a stall', () => {
  const { audio, player } = create()
  player.play(URL_A)
  audio.fire('playing')
  mock.timers.tick(15000)
  assert.equal(player.state, 'reconnecting')
})

test('nothing starts by itself while paused', () => {
  const { audio, player } = interrupted()
  audio.fire('error')
  globalThis.dispatchEvent?.(new Event('online'))
  mock.timers.tick(120000)
  assert.equal(player.state, 'paused')
  assert.equal(audio.loads.length, 1)
})

test('while paused, the button plays again and another player cancels the resume', () => {
  const a = interrupted()
  a.player.toggle(URL_A)
  assert.equal(a.player.state, 'loading')
  assert.equal(a.audio.loads.length, 2)

  const b = interrupted()
  create().player.play(URL_B)
  assert.equal(b.player.state, 'idle')
  assert.equal(b.audio.src, '')
})

test('blocked autoplay goes back to idle instead of retrying', async () => {
  const { audio, player } = create()
  audio.playError = Object.assign(new Error(), { name: 'NotAllowedError' })
  player.play(URL_A)
  await Promise.resolve()
  await Promise.resolve()
  assert.equal(player.state, 'idle')
})

test('an empty URL is an error', () => {
  const { player } = create()
  player.play('')
  assert.equal(player.state, 'error')
})
