import { claim, release } from './exclusive.js'
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_FIRST_PLAY_RETRIES,
  STALL_TIMEOUT_MS,
  reconnectDelay,
} from './resilience.js'

const isOnline = () => globalThis.navigator?.onLine !== false

/**
 * Plays one live stream at a time on an HTML audio element.
 *
 * States: idle | loading | playing | reconnecting | paused | error
 * `paused` means paused from outside (a call, a voice message, headphones): the
 * source is kept, or the browser would not try to resume it.
 * Fires `change` whenever `state` or `attempts` change.
 */
export class LivePlayer extends EventTarget {
  #audio
  #url = ''
  #state = 'idle'
  #wantsToPlay = false // user intent: rules over the element's own state
  #hasPlayed = false
  #attempts = 0
  #retryTimer = null
  #watchdogTimer = null
  #lastTime = 0
  #resumeOnVisible = false // the browser tried to resume, but was not allowed to play

  #onOnline = () => {
    if (this.active && this.#state !== 'playing') this.#connect()
  }
  #onVisible = () => {
    if (document.visibilityState !== 'visible') return
    if (this.#retryTimer || this.#resumeOnVisible) this.#connect()
  }

  constructor({ audio = new Audio() } = {}) {
    super()
    this.#audio = audio
    this.#audio.preload = 'none'
    this.#listen()
  }

  get state() {
    return this.#state
  }

  /** True while playing, connecting or reconnecting. Not while paused from outside. */
  get active() {
    return this.#wantsToPlay && this.#state !== 'paused'
  }

  get url() {
    return this.#url
  }

  /** Failed attempts since the stream last sounded. */
  get attempts() {
    return this.#attempts
  }

  /** Call it from a user gesture: browsers block audio otherwise. */
  play(url) {
    this.#clearTimers()
    this.#url = url || ''
    this.#hasPlayed = false
    this.#attempts = 0
    if (!this.#url) {
      this.#end('error')
      return
    }
    claim(this)
    if (!this.#wantsToPlay) {
      globalThis.addEventListener?.('online', this.#onOnline)
      globalThis.document?.addEventListener('visibilitychange', this.#onVisible)
    }
    this.#wantsToPlay = true
    this.#connect()
  }

  /** Live streams are not paused: the connection closes and play() starts in the present. */
  stop() {
    this.#end('idle')
  }

  toggle(url) {
    if (this.active && url === this.#url) this.stop()
    else this.play(url)
  }

  #end(state) {
    this.#wantsToPlay = false
    this.#resumeOnVisible = false
    release(this)
    globalThis.removeEventListener?.('online', this.#onOnline)
    globalThis.document?.removeEventListener('visibilitychange', this.#onVisible)
    this.#clearTimers()
    this.#audio.pause()
    this.#audio.removeAttribute('src')
    this.#audio.load()
    this.#attempts = 0
    this.#setState(state)
  }

  #connect() {
    this.#clearTimers()
    this.#resumeOnVisible = false
    this.#lastTime = 0
    this.#setState(this.#hasPlayed ? 'reconnecting' : 'loading')
    this.#audio.src = this.#url
    this.#audio.load()
    // Autoplay blocked: retrying is useless, it takes another click or, after an
    // interruption, a visible page. Every other failure also arrives as an `error` event.
    this.#audio.play()?.catch((err) => {
      if (err.name !== 'NotAllowedError' || !this.active) return
      if (!this.#hasPlayed) {
        this.stop()
        return
      }
      this.#pauseFromOutside()
      this.#resumeOnVisible = true
    })
    this.#armWatchdog(ATTEMPT_TIMEOUT_MS)
  }

  #scheduleReconnect() {
    // A stall followed by an error is one single drop
    if (!this.active || this.#retryTimer) return
    this.#attempts++
    if (!this.#hasPlayed && this.#attempts > MAX_FIRST_PLAY_RETRIES) {
      this.#end('error')
      return
    }
    this.#clearTimers()
    this.#setState(this.#hasPlayed ? 'reconnecting' : 'loading')
    this.#retryTimer = setTimeout(
      () => this.#connect(),
      reconnectDelay(this.#attempts, isOnline())
    )
  }

  #pauseFromOutside() {
    this.#clearTimers()
    this.#setState('paused')
  }

  #resumeFromOutside() {
    // On iPhone the resumed element fires `playing` but stays silent. Closing it and
    // connecting again brings the sound back, and returns to the present.
    this.#audio.pause()
    this.#audio.removeAttribute('src')
    this.#audio.load()
    this.#connect()
  }

  #armWatchdog(ms) {
    clearTimeout(this.#watchdogTimer)
    this.#watchdogTimer = setTimeout(() => this.#scheduleReconnect(), ms)
  }

  #clearTimers() {
    clearTimeout(this.#retryTimer)
    clearTimeout(this.#watchdogTimer)
    this.#retryTimer = null
    this.#watchdogTimer = null
  }

  #setState(state) {
    this.#state = state
    this.dispatchEvent(new Event('change'))
  }

  #listen() {
    const audio = this.#audio

    audio.addEventListener('playing', () => {
      if (!this.#wantsToPlay) return
      this.#clearTimers()
      this.#hasPlayed = true
      this.#attempts = 0
      this.#setState('playing')
      this.#armWatchdog(STALL_TIMEOUT_MS) // `playing` is a promise: time must advance
    })

    for (const type of ['waiting', 'stalled']) {
      audio.addEventListener(type, () => {
        if (this.#state === 'playing') this.#armWatchdog(STALL_TIMEOUT_MS)
      })
    }

    // `stalled` may arrive with plenty of buffer left: if time advances, all is well
    audio.addEventListener('timeupdate', () => {
      if (this.#state !== 'playing' || audio.currentTime <= this.#lastTime) return
      this.#lastTime = audio.currentTime
      clearTimeout(this.#watchdogTimer)
    })

    // Paused from outside (a call, a voice message, headphones, lock screen): keep the
    // source, or the browser does not resume it when the interruption ends.
    // Browsers also fire `pause` right before `ended`: that one is a drop, not a pause.
    // While reconnecting the element still holds the error of the drop, and a pause
    // must count anyway.
    audio.addEventListener('pause', () => {
      if (!this.#wantsToPlay || !audio.paused || audio.ended) return
      if (audio.error && this.#state === 'playing') return
      if (this.#hasPlayed && !audio.error) this.#pauseFromOutside()
      else this.stop()
    })

    // Resumed from outside. Our own play() never runs in the `paused` state
    audio.addEventListener('play', () => {
      if (this.#state === 'paused' && !audio.paused) this.#resumeFromOutside()
    })

    // A live stream never ends: `ended` means the server closed the connection
    audio.addEventListener('ended', () => this.#scheduleReconnect())
    audio.addEventListener('error', () => this.#scheduleReconnect())
  }
}
