// ENGINE
// Весь звук синтезатора на Tone.js. React-компоненты только вызывают функции отсюда.
//
// Схема:
//   голоса (Свеча, Девица, Гул) ─┐
//   хор Нави ─────────────────────┤
//   вышивка (ритм) ───────────────┼─→ Калинов мост (Навь) ─→ мастер ─→ колонки
//   нечисть ──────────────────────┘                                 └→ запись, зеркало
//   вьюга ────────────────────────────────────────────────────────→ мастер

import * as Tone from 'tone'
import {
  SCALES,
  VOICES,
  VOWELS,
  FORMANT_GAINS,
  CHOIR_GROUPS,
  CHOIR_VOICES,
  RITUAL
} from './config.js'
import { clamp, pick } from './utilities.js'

let ready = false
let scale = SCALES[0].steps
let reversedUntil = 0 // «Не оглядывайся»: до этого времени шаги идут задом наперёд

const listeners = { step: () => {}, sing: () => {} }
const patterns = {} // рисунки голосов: { on, degrees }
const voices = {}
const ritual = { grid: {}, synths: {}, channel: null }
const choir = {
  levels: CHOIR_GROUPS.map((group) => group.level),
  mode: 'hold', // hold — тянет, chant — чеканит короткими выкриками
  chantStep: 0,
  drift: 2,
  hold: 0,
  groups: [],
  voices: []
}
const nav = { value: 0, fata: 0.35 }
const creatures = {}
let master, waveform, recorder, wind

VOICES.forEach((voice) => {
  patterns[voice.key] = { on: [...voice.on], degrees: [...voice.degrees] }
})
RITUAL.forEach((row) => (ritual.grid[row.key] = Array(16).fill(0)))

// ---------- помощники ----------

const draw = (fn, time) => Tone.getDraw().schedule(fn, time)

function noteFreq(root, degree) {
  const semitones = scale[clamp(Math.round(degree), 0, 7)]
  return Tone.Frequency(root).transpose(semitones).toFrequency()
}

// ручка 0–1 → срез фильтра от minHz до minHz × 150
function setCutoff(filter, minHz, value) {
  filter.frequency.rampTo(minHz * 150 ** value, 0.05)
}

function stepIndex(step, length, time) {
  return time < reversedUntil ? length - 1 - step : step
}

function sing(key, time, duration) {
  draw(() => listeners.sing(key, 1), time)
  draw(() => listeners.sing(key, -1), time + duration)
}

// ---------- запуск ----------

export function onEvents(handlers) {
  Object.assign(listeners, handlers)
}

export const isReady = () => ready

// Звук включается только по клику. Создаём аудиоконтекст прямо в момент клика:
// так браузеры (особенно Safari и браузеры внутри приложений) не блокируют его.
export function start() {
  if (!ready) {
    unlockMobileAudio()
    Tone.setContext(
      new Tone.Context({ latencyHint: 'playback', lookAhead: 0.15 })
    )
    build()
    ready = true
  }

  // resume() не ждём: если браузер медлит, интерфейс не зависает,
  // а звук включится со следующим кликом
  return Tone.start().catch(() => {})
}

// Если браузер приостановил звук (свернули вкладку, пришёл звонок), будим его следующим кликом
export function wake() {
  if (ready && Tone.getContext().state !== 'running') Tone.start()
}

export const isRunning = () => ready && Tone.getContext().state === 'running'

// На iPhone Web Audio молчит при включённом беззвучном режиме.
// Тихий <audio> переключает страницу в режим «воспроизведения», и звук идёт.
function unlockMobileAudio() {
  const sampleRate = 8000
  const buffer = new ArrayBuffer(44 + sampleRate)
  const view = new DataView(buffer)
  const write = (offset, text) =>
    [...text].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)))

  write(0, 'RIFF')
  view.setUint32(4, 36 + sampleRate, true)
  write(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  write(36, 'data')
  view.setUint32(40, sampleRate, true)
  for (let i = 0; i < sampleRate; i++) view.setUint8(44 + i, 128)

  const audio = document.createElement('audio')
  audio.src = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }))
  audio.loop = true
  audio.setAttribute('playsinline', '')
  audio.play().catch(() => {})
}

function build() {
  Tone.getTransport().bpm.value = 84

  master = new Tone.Volume(-10)
  const compressor = new Tone.Compressor(-16, 3)
  const limiter = new Tone.Limiter(-1)
  // самые низы срезаем: колонки ноутбука их всё равно не играют, а от них «пукают»
  const rumble = new Tone.Filter({
    type: 'highpass',
    frequency: 70,
    rolloff: -24
  })
  // область 80–150 Гц тоже чуть прижимаем: гул и барабаны остаются, но динамик не «хлопает»
  const lowShelf = new Tone.Filter({
    type: 'lowshelf',
    frequency: 160,
    gain: -5
  })
  master.chain(rumble, lowShelf, compressor, limiter, Tone.getDestination())

  waveform = new Tone.Waveform(512)
  recorder = new Tone.Recorder()
  limiter.connect(waveform)
  limiter.connect(recorder)

  // Калинов мост: чем ближе к Нави, тем глуше, дрожащее и дальше звук
  nav.bus = new Tone.Gain(1)
  nav.vibrato = new Tone.Vibrato({ frequency: 0.5, depth: 0 })
  nav.filter = new Tone.Filter(14000, 'lowpass', -12)
  nav.delay = new Tone.FeedbackDelay({ delayTime: '4n', feedback: 0.5, wet: 0 })
  nav.reverb = new Tone.Reverb({ decay: 6, preDelay: 0.05, wet: 0.35 })
  nav.bus.chain(nav.vibrato, nav.filter, nav.delay, nav.reverb, master)

  // общий буфер белого шума и «сырой» контекст Web Audio — для голосов и нечисти
  const ctx = Tone.getContext().rawContext
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  creatures.ctx = ctx
  creatures.noise = buffer

  VOICES.forEach(buildVoice)
  buildChoir()
  buildRitual()
  buildCreatures()
  buildWind()
  buildSmoulder()
  buildDarkness()

  setNav(nav.value)
}

// ---------- голоса ----------

// Голоса собраны вручную из узлов Web Audio — тем же кодом, что в самой первой версии «Нити».
// Каждый голос пишет в свой узел-выход, а тот подключён к каналу Tone.js (громкость, «молчит»).
// В Нави все голоса чуть «проседают» по высоте и сильнее дрожат.

const navDetune = () => -nav.value * 70

function nativeOutput(channel, level = 1) {
  const output = creatures.ctx.createGain()
  output.gain.value = level
  Tone.connect(output, channel)
  return output
}

// release без щелчка: держим текущее значение и плавно уводим в ноль
function fadeOut(param, time, timeConstant) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(time)
  else {
    param.cancelScheduledValues(time)
    param.setValueAtTime(param.value, time)
  }
  param.setTargetAtTime(0, time, timeConstant)
}

// СВЕЧА — колокольчик: синус, который модулирует другой синус (частотная модуляция),
// плюс тихий обертон 2,76 — он и даёт «колокольность»
function createSvecha(channel) {
  const output = nativeOutput(channel)
  const params = { wax: 0.15, ring: 0.5, metal: 0.5 }
  // звенят одновременно не больше восьми колокольчиков: самый старый плавно глушим
  const live = []
  const MAX_BELLS = 8

  function release(item, at) {
    if (item.stopped) return
    item.stopped = true
    clearTimeout(item.timer)
    fadeOut(item.env.gain, at, 0.04)
    item.oscillators.forEach((osc) => osc.stop(at + 0.3))
    const index = live.indexOf(item)
    if (index >= 0) live.splice(index, 1)
  }

  function bell(f, time, velocity) {
    const ctx = creatures.ctx
    const env = ctx.createGain()
    env.gain.setValueAtTime(0, time)
    env.connect(output)

    const carrier = ctx.createOscillator()
    carrier.frequency.value = f
    carrier.detune.value = navDetune()

    const modulator = ctx.createOscillator()
    modulator.frequency.value = f * 3.5
    const depth = ctx.createGain()
    depth.gain.setValueAtTime(f * (0.6 + params.metal * 2.4), time)
    depth.gain.exponentialRampToValueAtTime(f * 0.05, time + 1.6)
    modulator.connect(depth)
    depth.connect(carrier.frequency)

    const partial = ctx.createOscillator()
    partial.frequency.value = f * 2.76
    partial.detune.value = navDetune()
    const partialGain = ctx.createGain()
    partialGain.gain.value = 0.12
    partial.connect(partialGain)
    partialGain.connect(env)
    carrier.connect(env)

    const attack = 0.004 + params.wax * 0.3
    const decay = 0.4 + params.ring * 1.6
    env.gain.linearRampToValueAtTime(0.2 * velocity, time + attack)
    env.gain.setTargetAtTime(0, time + attack, decay)

    // к этому моменту звон уже тише −45 дБ: дальше держать генераторы незачем,
    // иначе в быстрых местах их набирается под сотню и браузер не успевает (звук «пукает»)
    const end = time + attack + decay * 4
    const oscillators = [carrier, modulator, partial]
    oscillators.forEach((osc) => osc.start(time))

    while (live.length >= MAX_BELLS) release(live[0], time)
    const item = { env, oscillators, stopped: false }
    item.timer = setTimeout(
      () => release(item, Math.max(end, ctx.currentTime)),
      Math.max(0, (end - ctx.currentTime) * 1000)
    )
    live.push(item)
    return env
  }

  return {
    play: (f, length, time, velocity) => bell(f, time, velocity),
    hold(f) {
      const env = bell(f, creatures.ctx.currentTime + 0.005, 0.9)
      return { stop: () => fadeOut(env.gain, creatures.ctx.currentTime, 0.35) }
    },
    set: {
      wax: (v) => (params.wax = v),
      ring: (v) => (params.ring = v),
      metal: (v) => (params.metal = v)
    }
  }
}

// ДЕВИЦЫ — женский народный голос. Каждая нота — несколько певиц сразу, и у каждой всё своё:
// чуть другая высота и «длина горла» (форманты сдвинуты), своё вибрато, которое вступает
// не сразу, а через долю секунды, как у живых певиц, своё дрожание высоты.
// Источник — две пилы с завалом верхов (как голосовые связки), плюс дыхание.
// Всё это проходит через четыре форманты женской гласной. Нота въезжает снизу и в конце чуть спадает.

// форманты женских гласных: [частота, ширина полосы, громкость]
const FEMALE_VOWELS = {
  0: [
    [900, 90, 1],
    [1350, 110, 0.6],
    [2850, 170, 0.55],
    [3800, 220, 0.35]
  ], // А
  1: [
    [560, 80, 1],
    [920, 100, 0.55],
    [2800, 170, 0.4],
    [3750, 220, 0.22]
  ], // О
  2: [
    [420, 70, 1],
    [820, 90, 0.35],
    [2700, 170, 0.28],
    [3700, 220, 0.15]
  ] // У
}

function createMaidens(channel, options = {}) {
  const output = nativeOutput(channel, options.level || 1)
  const params = {
    vowel: options.vowel || 0,
    wax: 0.3,
    tremble: 0.4,
    scoop: 0.4,
    second: options.second == null ? 0.3 : options.second,
    breath: 0.4
  }
  const girlsCount = options.girls || 3

  // Облегчённая схема: у каждой певицы свой генератор и своё вибрато,
  // а форманты, дыхание и дрожание общие на ноту — две «стороны» хора, левая и правая.
  // Так узлов вдвое меньше, и слабый ноутбук не захлёбывается.
  function note(f, time, duration, velocity = 1) {
    const ctx = creatures.ctx
    let attack = 0.1 + params.wax * 0.8
    if (duration != null) attack = Math.min(attack, duration * 0.45)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0, time)
    env.gain.linearRampToValueAtTime(velocity, time + attack)
    env.connect(output)

    const tract = 0.97 + Math.random() * 0.06
    const sides = [-0.5, 0.5].map((pan) => {
      const tilt = ctx.createBiquadFilter()
      tilt.type = 'lowpass'
      tilt.frequency.value = 1900
      tilt.Q.value = 0.5
      const side = ctx.createGain()
      FEMALE_VOWELS[params.vowel].forEach(([frequency, width, gain]) => {
        const filter = ctx.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.value = frequency * tract * (pan < 0 ? 0.985 : 1.015)
        filter.Q.value = frequency / width
        const level = ctx.createGain()
        level.gain.value = gain * 6
        tilt.connect(filter)
        filter.connect(level)
        level.connect(side)
      })
      connectPanned(side, pan, env)
      return tilt
    })

    const sources = []

    // общее дрожание высоты
    const jitter = ctx.createBufferSource()
    jitter.buffer = creatures.noise
    jitter.loop = true
    const slow = ctx.createBiquadFilter()
    slow.type = 'lowpass'
    slow.frequency.value = 7
    const jitterDepth = ctx.createGain()
    jitterDepth.gain.value = 9
    jitter.connect(slow)
    slow.connect(jitterDepth)

    // дыхание через те же форманты
    const air = ctx.createBufferSource()
    air.buffer = creatures.noise
    air.loop = true
    const airHigh = ctx.createBiquadFilter()
    airHigh.type = 'highpass'
    airHigh.frequency.value = 900
    const airGain = ctx.createGain()
    airGain.gain.value = 0.04 + params.breath * 0.22
    air.connect(airHigh)
    airHigh.connect(airGain)
    sides.forEach((side) => airGain.connect(side))

    const girls = []
    for (let i = 0; i < girlsCount; i++) {
      girls.push({
        ratio: 1,
        cents: (Math.random() - 0.5) * 22,
        gain: i === 0 ? 0.42 : 0.3,
        side: i % 2
      })
    }
    if (params.second > 0.02) {
      girls.push(
        {
          ratio: 0.749,
          cents: (Math.random() - 0.5) * 18,
          gain: 0.26 * params.second,
          side: 0
        },
        {
          ratio: 0.749,
          cents: (Math.random() - 0.5) * 18,
          gain: 0.26 * params.second,
          side: 1
        }
      )
    }

    const scoopCents = params.scoop * 240
    const scoopTime = 0.07 + params.scoop * 0.15
    const depth = (14 + params.tremble * 46) * (1 + nav.value * 1.5)
    const oscillators = []

    girls.forEach((g, i) => {
      const t = time + (i === 0 ? 0 : Math.random() * 0.05)
      const base = g.cents + navDetune()

      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.value = f * g.ratio
      osc.detune.setValueAtTime(base - scoopCents, t)
      osc.detune.linearRampToValueAtTime(base, t + scoopTime)

      // вибрато вступает через 0,3–0,5 секунды и разгорается
      const lfo = ctx.createOscillator()
      lfo.frequency.value = 5.1 + Math.random() * 1.1
      const vibrato = ctx.createGain()
      vibrato.gain.setValueAtTime(0, t)
      vibrato.gain.setValueAtTime(0, t + 0.25)
      vibrato.gain.linearRampToValueAtTime(
        depth,
        t + 0.55 + Math.random() * 0.2
      )
      lfo.connect(vibrato)
      vibrato.connect(osc.detune)
      jitterDepth.connect(osc.detune)

      const gain = ctx.createGain()
      gain.gain.value = g.gain
      osc.connect(gain)
      gain.connect(sides[g.side])

      osc.start(t)
      lfo.start(t)
      sources.push(osc, lfo)
      oscillators.push({ osc, base })
    })

    const offset = Math.random() * 1.5
    jitter.start(time, offset)
    air.start(time, offset)
    sources.push(jitter, air)

    let stopped = false
    const handle = {
      stop(at, fall = true) {
        if (stopped) return
        stopped = true
        at = Math.max(at, ctx.currentTime)
        // в конце ноты голос чуть спадает вниз
        if (fall) {
          oscillators.forEach(({ osc, base }) => {
            osc.detune.cancelScheduledValues(at)
            osc.detune.setValueAtTime(base, at)
            osc.detune.linearRampToValueAtTime(base - 45, at + 0.3)
          })
        }
        fadeOut(env.gain, at, 0.16)
        sources.forEach((source) => source.stop(at + 0.85))
      }
    }
    if (duration != null) handle.stop(time + duration)
    return handle
  }

  return {
    play: (f, length, time, velocity) =>
      note(f, time, Tone.Time(length).toSeconds(), velocity),
    hold(f) {
      const handle = note(f, creatures.ctx.currentTime + 0.005)
      return { stop: () => handle.stop(creatures.ctx.currentTime, false) }
    },
    set: {
      vowel: (v) => (params.vowel = v),
      wax: (v) => (params.wax = v),
      tremble: (v) => (params.tremble = v),
      scoop: (v) => (params.scoop = v),
      second: (v) => (params.second = v),
      breath: (v) => (params.breath = v)
    }
  }
}

// ЖАЛЕЙКА — народная дудочка с пищиком: гнусавый, «крякающий» звук.
// Квадрат и пила через резонанс трубки, шум дыхания, вибрато с задержкой
// и украшения: перед нотой иногда проскакивает верхняя соседняя нота (форшлаг).
function createZhaleika(channel) {
  const output = nativeOutput(channel, 0.9)
  const params = { breath: 0.4, ornament: 0.4, tremble: 0.3, brightness: 0.5 }

  function note(f, time, duration, velocity = 1) {
    const ctx = creatures.ctx
    const env = ctx.createGain()
    env.gain.setValueAtTime(0, time)
    env.connect(output)

    const tube = ctx.createBiquadFilter()
    tube.type = 'bandpass'
    tube.frequency.value = 1100 + params.brightness * 900
    tube.Q.value = 1.4
    const top = ctx.createBiquadFilter()
    top.type = 'lowpass'
    top.frequency.value = 2500 + params.brightness * 2500
    tube.connect(top)
    top.connect(env)

    const square = ctx.createOscillator()
    square.type = 'square'
    const saw = ctx.createOscillator()
    saw.type = 'sawtooth'
    const sawGain = ctx.createGain()
    sawGain.gain.value = 0.5
    square.connect(tube)
    saw.connect(sawGain)
    sawGain.connect(tube)

    const base = navDetune()
    const ornament = Math.random() < params.ornament
    ;[square, saw].forEach((osc) => {
      osc.frequency.value = f
      if (ornament) {
        // форшлаг: на мгновение выше на тон, потом сама нота
        osc.detune.setValueAtTime(base + 200, time)
        osc.detune.setValueAtTime(base, time + 0.06)
      } else {
        osc.detune.setValueAtTime(base - 30, time)
        osc.detune.linearRampToValueAtTime(base, time + 0.04)
      }
    })

    const lfo = ctx.createOscillator()
    lfo.frequency.value = 5.8
    const vibrato = ctx.createGain()
    vibrato.gain.setValueAtTime(0, time)
    vibrato.gain.setValueAtTime(0, time + 0.15)
    vibrato.gain.linearRampToValueAtTime(10 + params.tremble * 35, time + 0.4)
    lfo.connect(vibrato)
    vibrato.connect(square.detune)
    vibrato.connect(saw.detune)

    const air = ctx.createBufferSource()
    air.buffer = creatures.noise
    air.loop = true
    const airFilter = ctx.createBiquadFilter()
    airFilter.type = 'bandpass'
    airFilter.frequency.value = f * 2
    airFilter.Q.value = 3
    const airGain = ctx.createGain()
    airGain.gain.value = params.breath * 0.5
    air.connect(airFilter)
    airFilter.connect(airGain)
    airGain.connect(env)

    env.gain.linearRampToValueAtTime(0.22 * velocity, time + 0.03)
    const end = time + duration
    env.gain.setTargetAtTime(0, end, 0.06)
    ;[square, saw, lfo].forEach((osc) => {
      osc.start(time)
      osc.stop(end + 0.5)
    })
    air.start(time, Math.random())
    air.stop(end + 0.5)
  }

  return {
    play: (f, length, time, velocity) =>
      note(f, time, Tone.Time(length).toSeconds(), velocity),
    set: {
      breath: (v) => (params.breath = v),
      ornament: (v) => (params.ornament = v),
      tremble: (v) => (params.tremble = v),
      brightness: (v) => (params.brightness = v)
    }
  }
}

// ШЕПТУНЬЯ — бабка шепчет заговор: слоги из шума через форманты гласных
// и шипящие согласные в начале. Высота шагов выбирает гласную.
const WHISPER_VOWELS = [
  [800, 1250], // а
  [500, 1800], // э
  [320, 2500], // и
  [520, 900], // о
  [380, 800], // у
  [450, 1500], // ы
  [700, 1700], // я
  [400, 1100] // ё
]

function createSheptunya(channel) {
  const output = nativeOutput(channel, 2.2)
  const params = { hiss: 0.5, near: 0.6, stumble: 0.25 }

  function syllableWhisper(degree, time, duration, velocity = 1) {
    if (Math.random() < params.stumble * 0.5) return
    const ctx = creatures.ctx
    const t = time + Math.random() * params.stumble * 0.05
    const length = Math.max(0.08, duration * (0.7 + Math.random() * 0.4))

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(
      0.5 * velocity * (0.4 + params.near),
      t + 0.02
    )
    env.gain.exponentialRampToValueAtTime(0.0001, t + length)
    connectPanned(env, (Math.random() - 0.5) * 0.5, output)

    // гласная шёпотом
    const voiced = noiseSource(t, length + 0.05)
    WHISPER_VOWELS[Math.round(degree) % WHISPER_VOWELS.length].forEach(
      (frequency, i) => {
        const filter = ctx.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.value = frequency
        filter.Q.value = 8
        const gain = ctx.createGain()
        gain.gain.value = i === 0 ? 1.4 : 0.9
        voiced.connect(filter)
        filter.connect(gain)
        gain.connect(env)
      }
    )

    // согласная в начале: «ш», «с» или «т»
    if (Math.random() < 0.4 + params.hiss * 0.6) {
      const consonant = noiseSource(t, 0.08)
      const high = ctx.createBiquadFilter()
      high.type = 'highpass'
      high.frequency.value = pick([2500, 4500, 6000])
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.4 * params.hiss + 0.05, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
      consonant.connect(high)
      high.connect(gain)
      gain.connect(env)
    }
  }

  return {
    // шептунье нужна не высота, а номер ступени — по нему выбирается гласная
    play: (f, length, time, velocity, step, degree) =>
      syllableWhisper(
        degree || 0,
        time,
        Tone.Time(length).toSeconds(),
        velocity
      ),
    set: {
      hiss: (v) => (params.hiss = v),
      near: (v) => (params.near = v),
      stumble: (v) => (params.stumble = v)
    }
  }
}

// ГУЛ — низкий гул: пила через резонансный фильтр, который закрывается за время ноты,
// под ней чистый синус для глубины
function createGul(channel) {
  // свой срез низа: сам гул слышен по обертонам, а «пукающая» основа на 73 Гц убрана
  const output = creatures.ctx.createGain()
  output.gain.value = 1
  const lowCut = creatures.ctx.createBiquadFilter()
  lowCut.type = 'highpass'
  lowCut.frequency.value = 95
  lowCut.Q.value = 0.6
  output.connect(lowCut)
  Tone.connect(lowCut, channel)
  const params = { wax: 0.2, depth: 0.5, growl: 0.4 }

  function drone(f, time, duration) {
    const ctx = creatures.ctx
    const out = ctx.createGain()
    out.gain.setValueAtTime(0.0001, time)
    out.connect(output)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 0.8 + params.growl * 2.5
    filter.frequency.setValueAtTime(300 + params.depth * 1200, time)
    filter.frequency.exponentialRampToValueAtTime(320, time + duration + 0.4)
    filter.connect(out)

    const saw = ctx.createOscillator()
    saw.type = 'sawtooth'
    saw.frequency.value = f
    saw.detune.value = navDetune()
    saw.connect(filter)

    const sine = ctx.createOscillator()
    sine.frequency.value = f * 2
    sine.detune.value = navDetune()
    const sineGain = ctx.createGain()
    sineGain.gain.value = 0.35
    sine.connect(sineGain)
    sineGain.connect(out)

    out.gain.linearRampToValueAtTime(0.2, time + 0.08 + params.wax * 0.4)
    out.gain.setTargetAtTime(0, time + duration, 0.25)
    ;[saw, sine].forEach((osc) => {
      osc.start(time)
      osc.stop(time + duration + 1.3)
    })
  }

  return {
    play: (f, length, time) => drone(f, time, Tone.Time(length).toSeconds()),
    set: {
      wax: (v) => (params.wax = v),
      depth: (v) => (params.depth = v),
      growl: (v) => (params.growl = v)
    }
  }
}

// ВАРГАН — пружинящий «боинг». Как у настоящего варгана, основной тон всегда один (ре большой октавы),
// а мелодию вытягивает «рот» — резонансный фильтр, который выбирает нужные обертоны.
// На каждом щипке рот быстро открывается снизу вверх — отсюда «пружина».
function createVarga(channel) {
  const output = nativeOutput(channel, 1.6)
  const params = { mouth: 0.6, ring: 0.5, spring: 0.5 }

  function pluck(f, time, velocity) {
    const ctx = creatures.ctx
    const env = ctx.createGain()
    env.gain.setValueAtTime(0, time)
    env.connect(output)

    const reed = ctx.createOscillator()
    reed.type = 'sawtooth'
    reed.frequency.value = 73.42
    reed.detune.value = navDetune()

    const mouth = ctx.createBiquadFilter()
    mouth.type = 'bandpass'
    mouth.Q.value = 6 + params.mouth * 22
    mouth.frequency.setValueAtTime(f * (1 - params.spring * 0.55), time)
    mouth.frequency.exponentialRampToValueAtTime(
      f,
      time + 0.04 + params.spring * 0.1
    )

    const body = ctx.createBiquadFilter()
    body.type = 'lowpass'
    body.frequency.value = 2600

    reed.connect(mouth)
    mouth.connect(body)
    body.connect(env)

    const decay = 0.15 + params.ring * 0.7
    env.gain.linearRampToValueAtTime(0.9 * velocity, time + 0.004)
    env.gain.setTargetAtTime(0, time + 0.01, decay)
    reed.start(time)
    reed.stop(time + decay * 4 + 0.1)
  }

  return {
    play: (f, length, time, velocity) => pluck(f, time, velocity),
    set: {
      mouth: (v) => (params.mouth = v),
      ring: (v) => (params.ring = v),
      spring: (v) => (params.spring = v)
    }
  }
}

const VOICE_FACTORY = {
  svecha: createSvecha,
  devitsa: (channel) =>
    createMaidens(channel, { vowel: 0, girls: 3, second: 0.3, level: 0.38 }),
  podruzhki: (channel) =>
    createMaidens(channel, { vowel: 1, girls: 4, second: 0, level: 0.3 }),
  zhaleika: createZhaleika,
  sheptunya: createSheptunya,
  gul: createGul,
  varga: createVarga
}

function buildVoice(config) {
  const channel = new Tone.Channel({
    volume: Tone.gainToDb(config.volume)
  }).connect(nav.bus)
  const voice = VOICE_FACTORY[config.key](channel)

  voice.channel = channel
  voice.config = config
  voices[config.key] = voice

  new Tone.Sequence(
    (time, rawStep) => {
      const step = stepIndex(rawStep, 8, time)
      const pattern = patterns[config.key]

      if (pattern.on[step]) {
        const frequency = noteFreq(config.root, pattern.degrees[step])
        voice.play(
          frequency,
          config.length,
          time,
          0.7 + Math.random() * 0.3,
          step,
          pattern.degrees[step]
        )
        sing(config.key, time, Tone.Time(config.length).toSeconds() + 0.6)
      }

      draw(() => listeners.step(config.key, step), time)
    },
    [0, 1, 2, 3, 4, 5, 6, 7],
    config.interval
  ).start(0)
}

// Клавиши A W S E D F T G Y H U J K: тринадцать полутонов от «до» первой октавы, поёт Девица
const held = {}

export function noteOn(index) {
  if (!ready || held[index]) return
  const f = 261.63 * Math.pow(2, index / 12)
  held[index] = voices.devitsa.hold(f)
  listeners.sing('devitsa', 1)
}

export function noteOff(index) {
  if (!held[index]) return
  held[index].stop()
  delete held[index]
  listeners.sing('devitsa', -1)
}

// ---------- обряд: события по тактам ----------
// Каждое событие срабатывает за 1/32 до начала такта: звук меняется точно на сильную долю,
// а картинка обновляется ровно в момент звучания

const songEvents = []
const songTimers = []

export function scheduleAtBar(bar, audioChange, screenChange) {
  const transport = Tone.getTransport()
  const at = Math.max(
    0,
    Tone.Time(`${bar}m`).toSeconds() - Tone.Time('32n').toSeconds()
  )
  const id = transport.schedule((time) => {
    if (audioChange) audioChange(time)
    // картинку меняем обычным таймером, а не через Tone.Draw: если компьютер подтормаживает,
    // Tone.Draw выбрасывает опоздавшие события, и часть обряда не показалась бы
    if (screenChange) {
      const delay =
        time + Tone.Time('32n').toSeconds() - Tone.getContext().currentTime
      songTimers.push(setTimeout(screenChange, Math.max(0, delay * 1000)))
    }
  }, at)
  songEvents.push(id)
}

export function clearSong() {
  const transport = Tone.getTransport()
  songEvents.forEach((id) => transport.clear(id))
  songEvents.length = 0
  songTimers.forEach(clearTimeout)
  songTimers.length = 0
}

export function rewind() {
  Tone.getTransport().position = 0
  choir.chantStep = 0
}

export const barSeconds = () => Tone.Time('1m').toSeconds()

export function setVoicePattern(key, on, degrees) {
  patterns[key] = { on: [...on], degrees: [...degrees] }
}

export function setVoiceParam(key, prop, value) {
  if (voices[key] && voices[key].set[prop]) voices[key].set[prop](value)
}

export function setVoiceVolume(key, value) {
  if (voices[key])
    voices[key].channel.volume.rampTo(
      Tone.gainToDb(Math.max(value, 0.0001)),
      0.05
    )
}

export function setVoiceMute(key, muted) {
  if (voices[key]) voices[key].channel.mute = muted
}

// ---------- хор Нави ----------
// Пилообразная волна проходит через четыре полосовых фильтра-форманты — так синтезатор «поёт гласную».
// Хор сам выбирает ноты: раз в 1–4 такта сдвигается «аккорд», каждый певчий тянет свою длину.

function buildChoir() {
  choir.bus = new Tone.Gain(1)
  choir.distortion = new Tone.Distortion({ distortion: 0.8, wet: 0 })
  choir.reverb = new Tone.Reverb({ decay: 7, preDelay: 0.07, wet: 0.6 })
  choir.channel = new Tone.Channel({ volume: -8 }).connect(nav.bus)

  choir.bus.chain(
    choir.distortion,
    new Tone.Chorus(0.8, 7, 0.8).start(),
    choir.reverb,
    new Tone.Limiter(-3),
    choir.channel
  )

  choir.groups = choir.levels.map((level) =>
    new Tone.Gain(level).connect(choir.bus)
  )
  choir.voices = CHOIR_VOICES.map(createChoirVoice)

  new Tone.Loop(() => {
    if (--choir.hold > 0) return
    choir.hold = pick([1, 2, 2, 4])
    choir.drift = clamp(choir.drift + pick([-2, -1, 0, 1, 2]), 0, 5)
  }, '1m').start(0)

  new Tone.Loop((time) => {
    if (choir.mode === 'hold')
      choir.voices.forEach((voice) => stepChoirVoice(voice, time))
  }, '4n').start(0)

  // «Чеканит»: весь хор разом коротко выкрикивает аккорд по рисунку из восьмых
  const CHANT = [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1]
  new Tone.Loop((time) => {
    const step = choir.chantStep
    choir.chantStep = (step + 1) % CHANT.length
    if (choir.mode !== 'chant' || !CHANT[step]) return
    const accent = step % 4 === 0 ? 1 : 0.7
    let sang = false
    choir.voices.forEach((voice) => {
      const { config } = voice
      if (choir.levels[config.group] < 0.02) return
      const degree = clamp(choir.drift + config.offset, 0, config.maxDegree)
      voice.oscillator.frequency.setValueAtTime(
        noteFreq(config.root, degree),
        time
      )
      voice.envelope.triggerAttackRelease(0.16, time, accent)
      sang = true
    })
    if (sang) sing('choir', time, 0.3)
  }, '8n').start(0)
}

export function setChoirMode(mode) {
  choir.mode = mode
  choir.voices.forEach((voice) => {
    voice.envelope.attack = mode === 'chant' ? 0.012 : 0.45
    voice.envelope.release = mode === 'chant' ? 0.3 : 1.6
  })
}

function createChoirVoice(config) {
  const vowel = CHOIR_GROUPS[config.group].vowel
  const oscillator = new Tone.Oscillator({
    type: 'sawtooth',
    frequency: noteFreq(config.root, 0)
  })
  const mix = new Tone.Gain(1)
  const envelope = new Tone.AmplitudeEnvelope({
    attack: 0.45,
    decay: 0.2,
    sustain: 0.85,
    release: 1.6
  })
  const output = new Tone.Gain(4)
  const panner = new Tone.Panner(config.pan)
  const vibrato = new Tone.LFO(4.5 + Math.random(), -7, 7)

  oscillator.chain(new Tone.Filter(1700, 'lowpass', -12), mix)
  vibrato.connect(oscillator.detune)

  VOWELS[vowel].forEach((frequency, i) => {
    const formant = new Tone.Filter({ type: 'bandpass', frequency, Q: 8 })
    mix.chain(formant, new Tone.Gain(FORMANT_GAINS[i]), envelope)
  })

  envelope.chain(output, panner, choir.groups[config.group])
  oscillator.start()
  vibrato.start()

  return { config, oscillator, envelope, busy: 0 }
}

function stepChoirVoice(voice, time) {
  const { config } = voice
  if (choir.levels[config.group] < 0.02) return
  if (voice.busy > 0) return voice.busy--
  if (Math.random() < 0.2) return (voice.busy = 1)

  const length = pick(config.lengths)
  const degree = clamp(
    choir.drift + config.offset + pick([0, 0, 1, -1]),
    0,
    config.maxDegree
  )
  const duration = Tone.Time('4n').toSeconds() * length * 0.92

  voice.oscillator.frequency.setValueAtTime(noteFreq(config.root, degree), time)
  voice.envelope.triggerAttackRelease(duration, time)
  voice.busy = length - 1
  sing('choir', time, duration)
}

export function setChoirLevel(index, value) {
  choir.levels[index] = value
  if (choir.groups[index]) choir.groups[index].gain.rampTo(value, 0.1)
}

export function setChoirAnxiety(value) {
  if (choir.distortion) choir.distortion.wet.rampTo(value * 0.6, 0.1)
}

export function setChoirSpace(value) {
  if (choir.reverb) choir.reverb.wet.rampTo(value, 0.1)
}

// ---------- обережная вышивка (ритм) ----------

function buildRitual() {
  ritual.channel = new Tone.Channel({ volume: Tone.gainToDb(0.8) }).connect(
    nav.bus
  )
  const out = ritual.channel

  const topot = new Tone.MembraneSynth({
    pitchDecay: 0.03,
    octaves: 2.5,
    envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.2 }
  }).connect(out)

  const buben = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.18, release: 0.05 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 5000,
    octaves: 1.5
  }).connect(out)
  buben.volume.value = -20

  const tresk = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.04, sustain: 0 }
  }).chain(new Tone.Filter(3500, 'bandpass'), out)
  tresk.volume.value = -6

  const zvon = new Tone.FMSynth({
    harmonicity: 8,
    modulationIndex: 2,
    envelope: { attack: 0.001, decay: 0.9, sustain: 0, release: 0.5 },
    modulationEnvelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.2 }
  }).connect(out)
  zvon.volume.value = -16

  const vzdoh = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.08, decay: 0.5, sustain: 0, release: 0.2 }
  }).chain(new Tone.Filter({ type: 'bandpass', frequency: 900, Q: 1.2 }), out)
  vzdoh.volume.value = -4

  ritual.native = nativeOutput(ritual.channel, 2.4)

  // Удар — глубокая бочка с падающей высотой, как в тёмном трэпе
  const udar = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 3,
    envelope: { attack: 0.001, decay: 0.45, sustain: 0, release: 0.2 }
  }).chain(new Tone.Filter(75, 'highpass'), out)
  udar.volume.value = -5

  // Барабан — большой обрядовый барабан с хлёстким шлепком
  const baraban = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 2,
    envelope: { attack: 0.002, decay: 0.45, sustain: 0, release: 0.3 }
  }).chain(new Tone.Filter(85, 'highpass'), out)
  baraban.volume.value = -6
  const slap = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.001, decay: 0.05, sustain: 0 }
  }).chain(new Tone.Filter(900, 'bandpass'), out)
  slap.volume.value = -10

  // Хлопок — три быстрых щелчка шума, как ладони
  const hlopok = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.1, sustain: 0 }
  }).chain(new Tone.Filter({ type: 'bandpass', frequency: 1300, Q: 0.9 }), out)
  hlopok.volume.value = -5

  // Шелест — короткий высокий шум, как хай-хэт
  const shelest = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.035, sustain: 0 }
  }).chain(new Tone.Filter(7000, 'highpass'), out)
  shelest.volume.value = -13

  ritual.play = {
    udar: (time) => udar.triggerAttackRelease('C2', '16n', time),
    baraban: (time) => {
      baraban.triggerAttackRelease('A2', '8n', time)
      slap.triggerAttackRelease(0.04, time)
    },
    hlopok: (time) => {
      hlopok.triggerAttackRelease(0.02, time, 0.6)
      hlopok.triggerAttackRelease(0.02, time + 0.012, 0.7)
      hlopok.triggerAttackRelease(0.1, time + 0.024)
    },
    shelest: (time) =>
      shelest.triggerAttackRelease(0.03, time, 0.6 + Math.random() * 0.4),
    shagi: (time) =>
      crunch(time, Math.random() * 0.6 - 0.3, 0.9, ritual.native),
    topot: (time) => topot.triggerAttackRelease('A1', '16n', time, 0.7),
    buben: (time) => buben.triggerAttackRelease(300, '16n', time, 0.8),
    tresk: (time) => {
      tresk.triggerAttackRelease('32n', time)
      tresk.triggerAttackRelease('64n', time + 0.035, 0.5)
    },
    zvon: (time) =>
      zvon.triggerAttackRelease(pick(['A6', 'D6', 'E6']), '8n', time),
    vzdoh: (time) => vzdoh.triggerAttackRelease('8n', time)
  }

  new Tone.Sequence(
    (time, rawStep) => {
      const step = stepIndex(rawStep, 16, time)
      RITUAL.forEach((row) => {
        if (ritual.grid[row.key][step]) ritual.play[row.key](time)
      })
      draw(() => listeners.step('ritual', step), time)
    },
    Array.from({ length: 16 }, (_, i) => i),
    '16n'
  ).start(0)
}

export function setRitualGrid(grid) {
  RITUAL.forEach((row) => (ritual.grid[row.key] = [...grid[row.key]]))
}

export function playRitualSound(key) {
  if (ready) ritual.play[key](Tone.now())
}

export function setRitualVolume(value) {
  if (ritual.channel)
    ritual.channel.volume.rampTo(Tone.gainToDb(Math.max(value, 0.0001)), 0.05)
}

// ---------- нечисть ----------
// Голоса существ собраны вручную из узлов Web Audio: короткие «слоги» с формантами,
// шорохи из шума и писк из синусов. Звучат через тот же Калинов мост.

function buildCreatures() {
  const { ctx } = creatures

  creatures.channel = new Tone.Channel({ volume: -4 }).connect(nav.bus)

  creatures.input = ctx.createGain()
  Tone.connect(creatures.input, creatures.channel)

  // хрипота для Бабы Яги
  creatures.rasp = ctx.createWaveShaper()
  const curve = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) curve[i] = Math.tanh(3.2 * (i / 512 - 1))
  creatures.rasp.curve = curve
  creatures.rasp.connect(creatures.input)

  // в Нави иногда кто-то шепчет
  setInterval(() => {
    if (nav.value > 0.65 && Math.random() < 0.55) whisper()
  }, 3500)
}

const VOWEL_FORMANTS = {
  a: [800, 1150, 2900],
  e: [500, 1750, 2500],
  i: [270, 2290, 3010],
  o: [450, 800, 2830],
  u: [325, 700, 2530]
}

function noiseSource(time, duration) {
  const { ctx, noise } = creatures
  const source = ctx.createBufferSource()
  source.buffer = noise
  source.loop = true
  source.start(time, Math.random() * 1.5)
  source.stop(time + duration)
  return source
}

function connectPanned(node, pan, destination) {
  const { ctx } = creatures
  if (ctx.createStereoPanner && pan != null) {
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    node.connect(panner)
    panner.connect(destination)
  } else {
    node.connect(destination)
  }
}

function formantBank(source, output, vowel, makeup) {
  const { ctx } = creatures
  const gains = [1, 0.55, 0.3]
  const q = [7, 9, 11]

  return VOWEL_FORMANTS[vowel].map((frequency, i) => {
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = q[i]
    const gain = ctx.createGain()
    gain.gain.value = gains[i] * makeup
    source.connect(filter)
    filter.connect(gain)
    gain.connect(output)
    return filter
  })
}

// Один «слог»: голос скользит от f0 к f1 через форманты гласной
function syllable(time, f0, f1, duration, vowel, peak, options = {}) {
  const { ctx } = creatures
  const output = ctx.createGain()
  output.gain.setValueAtTime(0.0001, time)
  connectPanned(output, options.pan, options.destination || creatures.input)

  const pre = ctx.createGain()
  const filters = formantBank(pre, output, vowel, options.makeup || 3)

  if (options.vowelTo) {
    VOWEL_FORMANTS[options.vowelTo].forEach((frequency, i) => {
      filters[i].frequency.setValueAtTime(VOWEL_FORMANTS[vowel][i], time)
      filters[i].frequency.linearRampToValueAtTime(frequency, time + duration)
    })
  }

  const oscillator = ctx.createOscillator()
  oscillator.type = options.type || 'sawtooth'
  oscillator.frequency.setValueAtTime(f0, time)
  oscillator.frequency.exponentialRampToValueAtTime(f1, time + duration)
  oscillator.connect(pre)
  oscillator.start(time)
  oscillator.stop(time + duration + 0.4)

  if (options.rasp) {
    const source = noiseSource(time, duration + 0.3)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = options.raspFrequency || 1800
    filter.Q.value = 1.2
    const gain = ctx.createGain()
    gain.gain.value = options.rasp
    source.connect(filter)
    filter.connect(gain)
    gain.connect(pre)
  }

  output.gain.exponentialRampToValueAtTime(
    peak,
    time + (options.attack || 0.012)
  )
  output.gain.setTargetAtTime(0.0001, time + duration * 0.6, duration * 0.25)
}

function blip(time, f0, f1, duration, peak, pan) {
  const { ctx } = creatures
  const oscillator = ctx.createOscillator()
  oscillator.frequency.setValueAtTime(f0, time)
  oscillator.frequency.exponentialRampToValueAtTime(f1, time + duration)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, time)
  gain.gain.exponentialRampToValueAtTime(peak, time + 0.01)
  gain.gain.setTargetAtTime(0.0001, time + duration * 0.5, duration * 0.3)

  oscillator.connect(gain)
  connectPanned(gain, pan, creatures.input)
  oscillator.start(time)
  oscillator.stop(time + duration + 0.5)
}

function hiss(time, duration, f0, f1, peak, pan, type = 'bandpass') {
  const { ctx } = creatures
  const source = noiseSource(time, duration)
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.Q.value = 2
  filter.frequency.setValueAtTime(f0, time)
  filter.frequency.exponentialRampToValueAtTime(f1, time + duration)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, time)
  gain.gain.exponentialRampToValueAtTime(peak, time + duration * 0.3)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)

  source.connect(filter)
  filter.connect(gain)
  connectPanned(gain, pan, creatures.input)
}

function whisper(level = 1) {
  const time = creatures.ctx.currentTime
  const pan = Math.random() * 1.6 - 0.8
  for (let k = 0; k < 3; k++) {
    hiss(
      time + k * 0.32 + Math.random() * 0.1,
      0.28,
      1500 + Math.random() * 900,
      3600,
      0.07 * level,
      pan
    )
  }
}

const CREATURE_SOUNDS = {
  yaga(time) {
    hiss(time, 0.5, 800, 2600, 0.12, -0.2)
    let t = time + 0.45
    for (let i = 0; i < 11; i++) {
      const f = (560 - i * 16) * (1 + (Math.random() - 0.5) * 0.12)
      syllable(t, f * 1.18, f * 0.82, 0.11, i % 3 === 2 ? 'e' : 'a', 0.55, {
        rasp: 0.7,
        destination: creatures.rasp,
        pan: 0.2
      })
      t += 0.155 - i * 0.004
    }
    syllable(t + 0.05, 420, 240, 1, 'e', 0.5, {
      rasp: 0.9,
      destination: creatures.rasp,
      vowelTo: 'a',
      pan: 0.2
    })
  },

  kiki(time) {
    let t = time
    for (let i = 0; i < 15; i++) {
      const f = 1150 + Math.random() * 350
      syllable(t, f * 1.1, f * 0.9, 0.05, 'i', 0.35, {
        rasp: 0.25,
        raspFrequency: 4000,
        pan: -0.35
      })
      t += 0.075 - i * 0.002
    }
    for (let j = 0; j < 8; j++) {
      hiss(
        time + Math.random() * 1.4,
        0.07,
        5000,
        3500,
        0.12,
        -0.5 + Math.random() * 0.3,
        'highpass'
      )
    }
  },

  leshy(time) {
    syllable(time, 120, 185, 0.7, 'a', 0.5, {
      vowelTo: 'o',
      rasp: 0.3,
      pan: -0.5
    })
    syllable(time + 0.65, 185, 105, 1.9, 'o', 0.5, {
      vowelTo: 'u',
      rasp: 0.25,
      pan: -0.5
    })
    blip(time + 2.9, 390, 350, 0.22, 0.25, 0.6)
    blip(time + 3.35, 400, 330, 0.6, 0.25, 0.6)
  },

  voron(time) {
    // хлопанье крыльев, потом хриплое карканье
    for (let k = 0; k < 6; k++) {
      hiss(time + k * 0.09, 0.07, 900, 400, 0.35, 0.4, 'lowpass')
    }
    let t = time + 0.65
    for (let i = 0; i < 4; i++) {
      const f = 820 + Math.random() * 120
      syllable(t, f, f * 0.62, 0.24, 'a', 0.55, {
        rasp: 0.9,
        raspFrequency: 2200,
        pan: 0.4,
        makeup: 3
      })
      t += i === 1 ? 0.75 : 0.38
    }
  },

  ryazhenyi(time) {
    // рычание ряженого на октаву выше: на 50 Гц оно звучало как «пук»
    syllable(time, 112, 100, 2.4, 'o', 0.5, {
      rasp: 0.5,
      raspFrequency: 500,
      attack: 0.25,
      pan: 0.5
    })
    syllable(time + 0.2, 168, 150, 2, 'u', 0.25, { attack: 0.3, pan: 0.5 })
    for (let k = 0; k < 14; k++) {
      blip(
        time + Math.random() * 2.2,
        2200 + Math.random() * 1500,
        2100,
        0.3,
        0.06,
        0.3 + Math.random() * 0.5
      )
    }
  }
}

export function callCreature(key) {
  if (!ready) return
  CREATURE_SOUNDS[key](creatures.ctx.currentTime + 0.05)
}

export function setCreaturesVolume(value) {
  if (creatures.channel)
    creatures.channel.volume.rampTo(
      Tone.gainToDb(Math.max(value, 0.0001)),
      0.05
    )
}

// ---------- шаги, тление, гадания ----------

// Шаг по снегу: десяток крошечных щелчков шума за десятую долю секунды (хруст)
// и глухой низкий удар пятки
function crunch(time, pan = 0, level = 1, destination = creatures.input) {
  const { ctx } = creatures
  const out = ctx.createGain()
  out.gain.value = level
  connectPanned(out, pan, destination)

  const grains = 9 + Math.floor(Math.random() * 6)
  for (let i = 0; i < grains; i++) {
    const t = time + Math.random() * 0.12
    const source = noiseSource(t, 0.012)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1400 + Math.random() * 3200
    filter.Q.value = 1.6
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(
      0.25 + Math.random() * 0.35,
      t + 0.002
    )
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      t + 0.008 + Math.random() * 0.006
    )
    source.connect(filter)
    filter.connect(gain)
    gain.connect(out)
  }

  const heel = noiseSource(time, 0.12)
  const low = ctx.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = 220
  const heelGain = ctx.createGain()
  heelGain.gain.setValueAtTime(0.0001, time)
  heelGain.gain.exponentialRampToValueAtTime(0.9, time + 0.01)
  heelGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11)
  heel.connect(low)
  low.connect(heelGain)
  heelGain.connect(out)
}

// Треск фитиля: один короткий щелчок
function crackle(time, level = 1, destination = creatures.input) {
  const { ctx } = creatures
  const source = noiseSource(time, 0.006)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 2200 + Math.random() * 4000
  filter.Q.value = 2
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, time)
  gain.gain.exponentialRampToValueAtTime(0.4 * level, time + 0.001)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.005)
  source.connect(filter)
  filter.connect(gain)
  connectPanned(gain, Math.random() * 0.4 - 0.2, destination)
}

// Тлеющая свеча: тихое шипение фитиля и редкий треск. Горит всегда, громкость — ручка «Тление»
const smoulder = { level: 0.4 }

function buildSmoulder() {
  const { ctx } = creatures
  smoulder.output = nativeOutput(master)

  const hiss = ctx.createBufferSource()
  hiss.buffer = creatures.noise
  hiss.loop = true
  const high = ctx.createBiquadFilter()
  high.type = 'highpass'
  high.frequency.value = 5500
  smoulder.hiss = ctx.createGain()
  smoulder.hiss.gain.value = 0
  hiss.connect(high)
  high.connect(smoulder.hiss)
  smoulder.hiss.connect(smoulder.output)
  hiss.start()

  setInterval(() => {
    if (smoulder.level <= 0.01) return
    const now = ctx.currentTime
    if (Math.random() < 0.35 * smoulder.level)
      crackle(now + Math.random() * 0.1, 0.5 + Math.random(), smoulder.output)
    if (Math.random() < 0.04 * smoulder.level) {
      for (let i = 0; i < 4; i++)
        crackle(now + i * 0.03 + Math.random() * 0.02, 1, smoulder.output)
    }
  }, 130)

  setSmoulder(smoulder.level)
}

export function setSmoulder(value) {
  smoulder.level = value
  if (smoulder.hiss)
    smoulder.hiss.gain.setTargetAtTime(
      value * 0.02,
      creatures.ctx.currentTime,
      0.2
    )
}

// Тьма: низкий тяжёлый гул под всем, пока ты в лесу. Три расстроенные пилы,
// фильтр медленно «дышит», а в Нави гул становится громче
const darkness = { level: 0.5 }

function buildDarkness() {
  darkness.gain = new Tone.Gain(0).connect(nav.bus)
  const filter = new Tone.Filter({ type: 'lowpass', frequency: 500, Q: 1 })
  const breathing = new Tone.LFO(0.05, 320, 900)
    .connect(filter.frequency)
    .start()
  filter.connect(darkness.gain)

  ;[
    ['D3', -3],
    ['D3', 3],
    ['A3', -2],
    ['D4', 2],
    ['Eb4', -4]
  ].forEach(([note, cents], i) => {
    const osc = new Tone.Oscillator({
      type: 'sawtooth',
      frequency: note,
      detune: cents
    })
    const level = new Tone.Gain(i === 4 ? 0.12 : 0.3)
    osc.chain(level, filter)
    osc.start()
  })
  setDarkness(darkness.level)
}

export function setDarkness(value) {
  darkness.level = value
  if (darkness.gain)
    darkness.gain.gain.rampTo(value * 0.22 * (1 + nav.value * 0.4), 0.5)
}

// --- Гадания. Каждое возвращает, через сколько секунд показать ответ ---

// Воск на воду: шипение горячего воска в холодной воде
export function oracleWax() {
  if (!ready) return 0
  const time = creatures.ctx.currentTime + 0.05
  hiss(time, 1.8, 6000, 2500, 1.5, 0, 'highpass')
  hiss(time + 0.05, 1.2, 3000, 1500, 0.8, 0.2)
  for (let i = 0; i < 22; i++)
    crackle(time + Math.random() * 1.6, 2 + Math.random() * 2)
  blip(time + 1.9, 180, 120, 0.8, 0.3, 0)
  return 2.2
}

// Зеркало: шёпот, стеклянный звон и низкий нарастающий гул
export function oracleMirror() {
  if (!ready) return 0
  const time = creatures.ctx.currentTime + 0.05
  whisper(2.5)
  syllable(time + 0.3, 147, 131, 2.6, 'u', 0.7, { attack: 1.2, makeup: 3 })
  blip(time + 1.4, 1760, 1740, 1.8, 0.18, -0.3)
  blip(time + 1.45, 2637, 2600, 1.6, 0.12, 0.3)
  setTimeout(() => whisper(2.5), 1200)
  return 2.8
}

// Башмачок за ворота: шаги по снегу. Если суженый придёт — шаги приближаются и стучат,
// если нет — проходят мимо и стихают
export function oracleGate(comes) {
  if (!ready) return 0
  const time = creatures.ctx.currentTime + 0.1
  const steps = 7
  for (let i = 0; i < steps; i++) {
    const p = i / (steps - 1)
    const level = comes ? 0.25 + p * 0.75 : 0.3 + Math.sin(p * Math.PI) * 0.6
    const pan = comes ? -0.8 + p * 0.8 : -0.9 + p * 1.8
    crunch(time + i * 0.62 + Math.random() * 0.05, pan, level * 4.5)
  }
  const end = time + steps * 0.62
  if (comes) {
    for (let k = 0; k < 3; k++) {
      blip(end + 0.5 + k * 0.42, 190, 120, 0.14, 0.35, 0)
      hiss(end + 0.5 + k * 0.42, 0.08, 600, 300, 0.2, 0)
    }
    return end - time + 1.9
  }
  return end - time + 0.4
}

// ---------- вьюга ----------

function buildWind() {
  wind = new Tone.Gain(0).connect(master)
  const filter = new Tone.AutoFilter({
    frequency: 0.07,
    baseFrequency: 400,
    octaves: 1.5
  }).start()
  new Tone.Noise('pink').chain(filter, wind).start()
}

export function setWind(value) {
  if (wind) wind.gain.rampTo(value * 0.05, 0.3)
}

// ---------- Калинов мост ----------

export function setNav(value) {
  nav.value = value
  setDarkness(darkness.level)
  if (!nav.bus) return
  nav.filter.frequency.rampTo(14000 * Math.pow(600 / 14000, value), 0.1)
  nav.vibrato.depth.rampTo(value * 0.12, 0.1)
  nav.delay.wet.rampTo(value * 0.45, 0.1)
  nav.reverb.wet.rampTo(
    Math.min(0.85, 0.15 + nav.fata * 0.5 + value * 0.3),
    0.1
  )
}

export function setFata(value) {
  nav.fata = value
  setNav(nav.value)
}

// ---------- общее ----------

export function play() {
  Tone.getTransport().start('+0.05')
}

export function stop() {
  Tone.getTransport().stop()
}

export function setBpmNow(value) {
  Tone.getTransport().bpm.value = value
}

export function setBpm(value) {
  Tone.getTransport().bpm.rampTo(value, 0.2)
}

export function setMaster(value) {
  if (master) master.volume.rampTo(Tone.gainToDb(Math.max(value, 0.0001)), 0.05)
}

export function setScale(steps) {
  scale = steps
}

// «Не оглядывайся»: один такт всё играет задом наперёд, внизу ухает
export function lookBack() {
  if (!ready) return
  reversedUntil = Tone.now() + Tone.Time('1m').toSeconds()
  const time = creatures.ctx.currentTime
  blip(time, 240, 120, 1.2, 0.2, 0)
  hiss(time, 1.2, 1400, 300, 0.12, 0)
  whisper()
}

export function getWaveform() {
  return ready ? waveform.getValue() : null
}

export function startRecording() {
  if (ready && recorder.state !== 'started') recorder.start()
}

export async function stopRecording() {
  if (!ready || recorder.state !== 'started') return null
  const blob = await recorder.stop()
  return URL.createObjectURL(blob)
}
