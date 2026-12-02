import classnames from 'classnames'
import React, { PureComponent } from 'react'

import Button from '../components/Button/Button.jsx'
import Slider from '../components/Slider/Slider.jsx'
import Panel from '../components/Panel/Panel.jsx'
import Welcome from '../components/Welcome/Welcome.jsx'
import Screen from '../components/Screen/Screen.jsx'
import CreaturePads from '../components/CreaturePads/CreaturePads.jsx'
import Recorder from '../components/Recorder/Recorder.jsx'
import ToggleButtonSet from '../components/ToggleButtonSet/ToggleButtonSet.jsx'
import VoicePanel from '../components/VoicePanel/VoicePanel.jsx'
import ChoirPanel from '../components/ChoirPanel/ChoirPanel.jsx'
import Rhythm from '../components/Rhythm/Rhythm.jsx'
import Bridge from '../components/Bridge/Bridge.jsx'

import * as engine from '../javascript/engine.js'
import {
  SCALES,
  VOICES,
  CHOIR_GROUPS,
  RITUAL,
  RITUAL_PRESETS,
  CREATURES,
  RITES,
  NAPEVY
} from '../javascript/config.js'
import { parsePattern, pick } from '../javascript/utilities.js'

const KEYS = 'awsedftgyhujk'
const SILENT = {
  on: [0, 0, 0, 0, 0, 0, 0, 0],
  degrees: [0, 0, 0, 0, 0, 0, 0, 0]
}

function presetGrid(name) {
  const preset = RITUAL_PRESETS[name]
  const grid = {}
  RITUAL.forEach((row) => (grid[row.key] = parsePattern(preset[row.key])))
  return grid
}

function initialVoices() {
  return VOICES.map((voice) => {
    const values = {}
    voice.knobs.forEach((knob) => (values[knob.prop] = knob.value))
    if (voice.modes) {
      const mode = voice.modes.find((item) => item.name === voice.mode)
      Object.assign(values, mode.values)
    }
    return {
      ...voice,
      on: [...voice.on],
      degrees: [...voice.degrees],
      values,
      muted: false
    }
  })
}

function savedName() {
  try {
    return localStorage.getItem('nit-name') || ''
  } catch (e) {
    return ''
  }
}

export default class Container extends PureComponent {
  constructor(props) {
    super(props)

    this.state = {
      entered: false,
      name: savedName(),
      playing: false,
      bpm: 72,
      master: 0.8,
      wind: 0.35,
      darkness: 0.5,
      smoulder: 0.4,
      scale: SCALES[0].name,
      bridge: [10, 50], // [Явь→Навь, Фата] в процентах
      voices: initialVoices(),
      choir: {
        levels: CHOIR_GROUPS.map((group) => group.level),
        anxiety: 0.15,
        mode: 'hold',
        space: 0.6
      },
      ritual: presetGrid('Святки'),
      ritualVolume: 0.8,
      current: {},
      singing: {},
      creaturesOut: {},
      story: '',
      look: false,
      recording: false,
      recordUrl: null,
      soundOn: false,
      vision: false,
      napev: null,
      rite: false,
      ritePart: -1,
      riteKey: RITES[0].key,
      wax: 0.3
    }

    this.timers = []
    this.creatureTimers = {}
  }

  componentDidMount() {
    document.addEventListener('pointerdown', this.handleWake)
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    this.soundTimer = setInterval(this.checkSound, 1000)
    engine.onEvents({
      step: (key, step) => {
        this.setState((state) => ({
          current: { ...state.current, [key]: step }
        }))
      },
      sing: (key, delta) => {
        this.setState((state) => ({
          singing: {
            ...state.singing,
            [key]: Math.max(0, (state.singing[key] || 0) + delta)
          }
        }))
      }
    })
  }

  componentWillUnmount() {
    this.clearStory()
    document.removeEventListener('pointerdown', this.handleWake)
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    clearInterval(this.soundTimer)
  }

  // Клавиатура компьютера: A W S E D F T G Y H U J K — поёт Девица
  handleKeyDown = (e) => {
    if (!this.state.entered || e.repeat || e.metaKey || e.ctrlKey) return
    if (e.target.tagName === 'INPUT') return
    const index = KEYS.indexOf(e.key.toLowerCase())
    if (index < 0) return
    engine.start()
    engine.noteOn(index)
  }

  handleKeyUp = (e) => {
    const index = KEYS.indexOf(e.key.toLowerCase())
    if (index >= 0) engine.noteOff(index)
  }

  handleWake = () => {
    engine.wake()
  }

  // Раз в секунду проверяем, разрешил ли браузер звук, и показываем это в шапке
  checkSound = () => {
    const soundOn = engine.isRunning()
    if (soundOn !== this.state.soundOn) this.setState({ soundOn })
  }

  handleSoundClick = () => {
    engine.start()
    setTimeout(this.checkSound, 300)
  }

  // Передаём в звуковой движок всё, что сейчас стоит на ручках
  syncEngine() {
    const {
      bpm,
      master,
      wind,
      scale,
      bridge,
      voices,
      choir,
      ritual,
      ritualVolume
    } = this.state

    engine.setBpm(bpm)
    engine.setMaster(master)
    engine.setWind(wind)
    engine.setDarkness(this.state.darkness)
    engine.setSmoulder(this.state.smoulder)
    engine.setScale(SCALES.find((item) => item.name === scale).steps)
    engine.setFata(bridge[1] / 100)
    engine.setNav(bridge[0] / 100)

    voices.forEach((voice) => {
      engine.setVoicePattern(voice.key, voice.on, voice.degrees)
      engine.setVoiceVolume(voice.key, voice.volume)
      engine.setVoiceMute(voice.key, voice.muted)
      Object.entries(voice.values).forEach(([prop, value]) =>
        engine.setVoiceParam(voice.key, prop, value)
      )
    })

    choir.levels.forEach((level, i) => engine.setChoirLevel(i, level))
    engine.setChoirAnxiety(choir.anxiety)
    engine.setChoirMode(choir.mode)
    engine.setChoirSpace(choir.space)

    engine.setRitualGrid(ritual)
    engine.setRitualVolume(ritualVolume)
  }

  // ---------- вход и общие кнопки ----------

  handleEnter = (name) => {
    engine.start()
    this.syncEngine()
    try {
      if (name) localStorage.setItem('nit-name', name)
    } catch (e) {}
    this.setState({ entered: true, name })

    setTimeout(this.checkSound, 300)
  }

  handleTogglePlay = () => {
    if (this.state.playing) this.stopPlaying()
    else this.startPlaying()
  }

  startPlaying() {
    engine.start()
    engine.play()
    this.setState({ playing: true })
  }

  stopPlaying() {
    engine.stop()
    engine.clearSong()
    this.clearStory()
    this.setState({
      playing: false,
      rite: false,
      ritePart: -1,
      current: {},
      singing: {},
      story: ''
    })
  }

  handleScale = (name) => {
    engine.setScale(SCALES.find((item) => item.name === name).steps)
    this.setState({ scale: name })
  }

  handleGlobal = (property, value) => {
    if (property === 'bpm') engine.setBpm(value)
    if (property === 'master') engine.setMaster(value)
    if (property === 'wind') engine.setWind(value)
    if (property === 'darkness') engine.setDarkness(value)
    if (property === 'smoulder') engine.setSmoulder(value)
    this.setState({ [property]: value })
  }

  handleBridge = (position) => {
    engine.setNav(position[0] / 100)
    engine.setFata(position[1] / 100)
    this.setState({ bridge: position })
  }

  // «Леший водит»: всё перемешать
  handleRandom = () => {
    const voices = this.state.voices.map((voice) => {
      const on = voice.on.map(() => (Math.random() < 0.6 ? 1 : 0))
      const degrees = voice.degrees.map(() => Math.floor(Math.random() * 8))
      engine.setVoicePattern(voice.key, on, degrees)
      return { ...voice, on, degrees }
    })

    const ritual = presetGrid(pick(['Святки', 'Ночь', 'Набег', 'Пляска']))
    engine.setRitualGrid(ritual)

    this.setState({ voices, ritual })
    this.handleBridge([Math.floor(Math.random() * 100), this.state.bridge[1]])
    this.handleCall(pick(CREATURES).key)
    if (!this.state.playing) this.startPlaying()
  }

  handleLookBack = () => {
    engine.lookBack()
    this.setState({ look: true })
    this.timers.push(setTimeout(() => this.setState({ look: false }), 2600))
  }

  // ---------- голоса ----------

  updateVoice(key, change) {
    const voices = this.state.voices.map((voice) =>
      voice.key === key ? { ...voice, ...change(voice) } : voice
    )
    this.setState({ voices })
    return voices.find((voice) => voice.key === key)
  }

  handleToggleStep = (key, step) => {
    const voice = this.updateVoice(key, (v) => {
      const on = [...v.on]
      on[step] = on[step] ? 0 : 1
      return { on }
    })
    engine.setVoicePattern(key, voice.on, voice.degrees)
  }

  handleDegree = (key, step, value) => {
    const voice = this.updateVoice(key, (v) => {
      const degrees = [...v.degrees]
      degrees[step] = value
      return { degrees }
    })
    engine.setVoicePattern(key, voice.on, voice.degrees)
  }

  handleKnob = (key, prop, value) => {
    engine.setVoiceParam(key, prop, value)
    this.updateVoice(key, (v) => ({ values: { ...v.values, [prop]: value } }))
  }

  // Настрой голоса: ручки встают в положения из config.js
  handleMode = (key, name) => {
    const voice = this.state.voices.find((item) => item.key === key)
    const mode = voice.modes.find((item) => item.name === name)
    Object.entries(mode.values).forEach(([prop, value]) =>
      engine.setVoiceParam(key, prop, value)
    )
    this.updateVoice(key, (v) => ({
      mode: name,
      values: { ...v.values, ...mode.values }
    }))
  }

  handleVolume = (key, value) => {
    engine.setVoiceVolume(key, value)
    this.updateVoice(key, () => ({ volume: value }))
  }

  handleMute = (key) => {
    const voice = this.updateVoice(key, (v) => ({ muted: !v.muted }))
    engine.setVoiceMute(key, voice.muted)
  }

  // ---------- хор ----------

  handleChoirLevel = (index, value) => {
    engine.setChoirLevel(index, value)
    this.setState((state) => {
      const levels = [...state.choir.levels]
      levels[index] = value
      return { choir: { ...state.choir, levels } }
    })
  }

  handleChoirParam = (property, value) => {
    if (property === 'anxiety') engine.setChoirAnxiety(value)
    if (property === 'space') engine.setChoirSpace(value)
    this.setState((state) => ({ choir: { ...state.choir, [property]: value } }))
  }

  handleChoirMode = (mode) => {
    engine.setChoirMode(mode)
    this.setState((state) => ({ choir: { ...state.choir, mode } }))
  }

  // ---------- напевы ----------
  // Ставит весь синтезатор в настрой по мотивам референсов: темп, лад, ритм, рисунки голосов, хор

  handleNapev = (name) => {
    const napev = NAPEVY.find((item) => item.name === name)
    engine.start()

    this.setState(
      (state) => ({
        napev: name,
        bpm: napev.bpm,
        scale: napev.scale,
        ritual: presetGrid(napev.ritual),
        choir: { ...state.choir, ...napev.choir },
        voices: state.voices.map((voice) => {
          // в напеве голос не указан — молчит; у «Святок» голоса берутся как в начале
          const pattern =
            napev.voices[voice.key] ||
            (Object.keys(napev.voices).length
              ? SILENT
              : VOICES.find((item) => item.key === voice.key))
          return {
            ...voice,
            on: [...pattern.on],
            degrees: [...pattern.degrees],
            muted: false
          }
        })
      }),
      () => {
        this.syncEngine()
        if (!this.state.playing) this.startPlaying()
      }
    )
  }

  // ---------- вышивка ----------

  handleCell = (row, step, value) => {
    this.setState((state) => {
      const ritual = { ...state.ritual, [row]: [...state.ritual[row]] }
      ritual[row][step] = value ? 1 : 0
      engine.setRitualGrid(ritual)
      return { ritual }
    })
  }

  handlePreset = (name) => {
    const ritual = presetGrid(name)
    engine.setRitualGrid(ritual)
    this.setState({ ritual })
  }

  handleRitualVolume = (property, value) => {
    engine.setRitualVolume(value)
    this.setState({ ritualVolume: value })
  }

  // ---------- нечисть ----------

  handleCall = (key) => {
    engine.callCreature(key)
    clearTimeout(this.creatureTimers[key])
    this.setState((state) => ({
      creaturesOut: { ...state.creaturesOut, [key]: true }
    }))
    this.creatureTimers[key] = setTimeout(() => {
      this.setState((state) => ({
        creaturesOut: { ...state.creaturesOut, [key]: false }
      }))
    }, 4300)
  }

  // ---------- сказка ----------

  clearStory() {
    this.timers.forEach(clearTimeout)
    this.timers = []
    cancelAnimationFrame(this.bridgeFrame)
  }

  at(seconds, fn) {
    this.timers.push(setTimeout(fn, seconds * 1000))
  }

  moveBridge(toX, duration) {
    cancelAnimationFrame(this.bridgeFrame)
    const [fromX, y] = this.state.bridge
    const start = performance.now()
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
      this.handleBridge([Math.round(fromX + (toX - fromX) * eased), y])
      if (p < 1) this.bridgeFrame = requestAnimationFrame(step)
    }
    this.bridgeFrame = requestAnimationFrame(step)
  }

  // ---------- обряд ----------
  // Четыре песни-обряда. Части и мелодии — в RITES (config.js).
  // Звук меняется по тактам внутри звукового движка, картинка — в тот же момент.

  handleRite = () => {
    if (this.state.rite) this.stopPlaying()
    else this.startRite()
  }

  startRite() {
    engine.start()
    engine.stop()
    engine.clearSong()
    this.clearStory()

    const RITE = RITES.find((item) => item.key === this.state.riteKey)
    engine.setBpmNow(RITE.bpm)
    engine.setScale(SCALES.find((item) => item.name === RITE.scale).steps)
    engine.rewind()

    const [first, ...rest] = RITE.parts
    this.applyPartAudio(first)
    this.applyPartScreen(first, 0)

    rest.forEach((part) => {
      engine.scheduleAtBar(
        part.bar,
        () => this.applyPartAudio(part),
        () => this.applyPartScreen(part, RITE.parts.indexOf(part))
      )
    })
    engine.scheduleAtBar(RITE.bars, null, () => this.stopPlaying())

    engine.play()
    this.setState({
      playing: true,
      rite: true,
      bpm: RITE.bpm,
      scale: RITE.scale,
      napev: null
    })
  }

  applyPartAudio(part) {
    VOICES.forEach((voice) => {
      const pattern = part.voices[voice.key] || SILENT
      engine.setVoicePattern(voice.key, pattern.on, pattern.degrees)
    })
    if (part.ritual) engine.setRitualGrid(presetGrid(part.ritual))
    if (part.choir) {
      engine.setChoirMode(part.choir.mode)
      part.choir.levels.forEach((level, i) => engine.setChoirLevel(i, level))
    }
  }

  applyPartScreen(part, index) {
    this.setState((state) => {
      const change = {
        voices: state.voices.map((voice) => {
          const pattern = part.voices[voice.key] || SILENT
          return {
            ...voice,
            on: [...pattern.on],
            degrees: [...pattern.degrees],
            muted: false
          }
        })
      }
      if (part.ritual) change.ritual = presetGrid(part.ritual)
      if (part.choir) change.choir = { ...state.choir, ...part.choir }
      if (part.title) {
        change.story = part.title
        change.ritePart = index
      }
      return change
    })

    if (part.bridge) {
      const [target, bars] = part.bridge
      this.moveBridge(target, bars * engine.barSeconds() * 1000)
    }

    ;(part.events || []).forEach((event) => {
      if (event === 'steps') engine.oracleGate(false)
      if (event === 'knock') engine.oracleGate(true)
      if (event === 'wax') engine.oracleWax()
      if (event === 'mirror') {
        engine.oracleMirror()
        this.setState({ vision: true })
        this.timers.push(
          setTimeout(() => this.setState({ vision: false }), 5000)
        )
      }
      if (event === 'look') this.handleLookBack()
      if (CREATURES.some((creature) => creature.key === event))
        this.handleCall(event)
    })
  }

  // ---------- запись ----------

  handleRecord = async () => {
    if (this.state.recording) {
      const url = await engine.stopRecording()
      this.setState({ recording: false, recordUrl: url })
    } else {
      engine.startRecording()
      this.setState({ recording: true })
    }
  }

  // Воск для всех голосов сразу: как мягко загорается звук
  handleWax = (property, value) => {
    this.setState((state) => ({
      wax: value,
      voices: state.voices.map((voice) => {
        if (!voice.knobs.some((knob) => knob.prop === 'wax')) return voice
        engine.setVoiceParam(voice.key, 'wax', value)
        return { ...voice, values: { ...voice.values, wax: value } }
      })
    }))
  }

  handleFata = (property, value) => {
    this.handleBridge([this.state.bridge[0], Math.round(value * 100)])
  }

  handleBridgeSlider = (property, value) => {
    this.handleBridge([Math.round(value * 100), this.state.bridge[1]])
  }

  render() {
    const {
      entered,
      name,
      playing,
      bpm,
      master,
      wind,
      scale,
      bridge,
      voices,
      choir,
      ritual,
      ritualVolume,
      current,
      singing,
      creaturesOut,
      story,
      look,
      recording,
      recordUrl,
      soundOn,
      darkness,
      smoulder,
      vision,
      napev,
      rite,
      ritePart,
      riteKey,
      wax
    } = this.state
    const RITE = RITES.find((item) => item.key === riteKey)

    const greeting = name
      ? `${name}, свечи ждут. Не оглядывайся.`
      : 'Святочное гадание в зимнем лесу. Не оглядывайся.'

    return (
      <div className={classnames('Container', { playing: playing })}>
        {!entered && <Welcome name={name} handleEnter={this.handleEnter} />}

        {/* ---------- шапка ---------- */}
        <header className="Header">
          <div className="titleBlock">
            <h1>Нить</h1>
            <p className="greeting">{greeting}</p>
            <button
              type="button"
              className={classnames('soundStatus', { on: soundOn })}
              onClick={this.handleSoundClick}
            >
              <span className="dot" />
              {soundOn ? 'Звук включён' : 'Звук выключен — нажми'}
            </button>
          </div>
          <div className="transport">
            <Button
              accent
              text={playing ? 'Погасить свечи' : 'Зажечь свечи'}
              title="Запустить или остановить все голоса"
              handleClick={this.handleTogglePlay}
            />
            <Button
              text={rite ? 'Прервать обряд' : 'Начать обряд'}
              title="Сыграть выбранный обряд целиком"
              handleClick={this.handleRite}
            />
            <Button
              text="Леший водит"
              title="Перемешать все узоры"
              handleClick={this.handleRandom}
            />
            <Button
              text="Не оглядывайся"
              title="Один такт всё играет задом наперёд"
              handleClick={this.handleLookBack}
            />
          </div>
          <div className="globals">
            <ToggleButtonSet
              title="Лад"
              options={SCALES.map((item) => item.name)}
              hints={SCALES.map((item) => item.hint)}
              value={scale}
              handleClick={this.handleScale}
            />
            <Slider
              name="Темп"
              property="bpm"
              min={50}
              max={140}
              step={1}
              value={bpm}
              format={(v) => v}
              handleChange={this.handleGlobal}
            />
          </div>
        </header>

        {/* ---------- сцена и мост ---------- */}
        <section className="stageRow">
          <div className="stage">
            <Screen
              singing={singing}
              creaturesOut={creaturesOut}
              nav={bridge[0] / 100}
              wind={wind}
              look={look}
              vision={vision}
              story={story}
            />
            <p className="keysHint">
              Пой сама: клавиши <kbd>A</kbd> <kbd>W</kbd> <kbd>S</kbd>{' '}
              <kbd>E</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>T</kbd> <kbd>G</kbd>{' '}
              <kbd>Y</kbd> <kbd>H</kbd> <kbd>U</kbd> <kbd>J</kbd> <kbd>K</kbd> —
              тянет запевала.
            </p>
            <CreaturePads out={creaturesOut} handleCall={this.handleCall} />
          </div>

          <Panel
            className="BridgePanel"
            title="Калинов мост"
            hint="Веди огонёк вправо — звук уходит в Навь: глохнет, плывёт и отдаётся эхом. Вверх — гуще фата, больше эха."
          >
            <Bridge position={bridge} handleChange={this.handleBridge} />
            <div className="knobs">
              <Slider
                name="Фата"
                hint="эхо, будто звук из-за вуали"
                property="fata"
                min={0}
                max={1}
                value={bridge[1] / 100}
                handleChange={this.handleFata}
              />
              <Slider
                name="Воск"
                hint="как мягко загораются голоса"
                property="wax"
                min={0}
                max={1}
                value={wax}
                handleChange={this.handleWax}
              />
              <Slider
                name="Вьюга"
                hint="ветер и снег"
                property="wind"
                min={0}
                max={1}
                value={wind}
                handleChange={this.handleGlobal}
              />
              <Slider
                name="Тление"
                hint="шипит и трещит свеча"
                property="smoulder"
                min={0}
                max={1}
                value={smoulder}
                handleChange={this.handleGlobal}
              />
              <Slider
                name="Тьма"
                hint="тяжёлый гул под всем"
                property="darkness"
                min={0}
                max={1}
                value={darkness}
                handleChange={this.handleGlobal}
              />
              <Slider
                name="Полночь"
                hint="общая громкость"
                property="master"
                min={0}
                max={1}
                value={master}
                handleChange={this.handleGlobal}
              />
            </div>
            <Recorder
              recording={recording}
              url={recordUrl}
              handleToggle={this.handleRecord}
            />
          </Panel>
        </section>

        {/* ---------- обряды ---------- */}
        <section className={classnames('rite', { active: rite })}>
          <div className="riteHead">
            <div>
              <h2>Обряды</h2>
              <p>
                Выбери обряд — синтезатор сам сыграет песню целиком, со своими
                мелодиями, ладом и нечистью. Ручки можно крутить по ходу.
              </p>
            </div>
            <Button
              accent
              text={rite ? 'Прервать обряд' : 'Начать обряд'}
              handleClick={this.handleRite}
            />
          </div>
          <div className="riteList">
            {RITES.map((item) => (
              <button
                type="button"
                key={item.key}
                disabled={rite && item.key !== riteKey}
                className={classnames('riteCard', {
                  selected: item.key === riteKey
                })}
                onClick={() => this.setState({ riteKey: item.key })}
              >
                <span className="name">{item.name}</span>
                <span className="what">{item.hint}</span>
                <span className="meta">
                  {item.scale} · {item.bpm} ударов · ~
                  {Math.round((item.bars * 4 * 60) / item.bpm / 6) / 10} мин
                </span>
              </button>
            ))}
          </div>
          <ol className="parts">
            {RITE.parts
              .filter((part) => part.title && part.bar < RITE.bars - 2)
              .map((part) => {
                const index = RITE.parts.indexOf(part)
                return (
                  <li
                    key={part.bar}
                    className={classnames({
                      now: rite && ritePart === index,
                      done: rite && ritePart > index
                    })}
                  >
                    {part.title}
                  </li>
                )
              })}
          </ol>
        </section>

        {/* ---------- напевы ---------- */}
        <section className="napevyRow">
          <div className="rowTitle">
            Напевы — быстрый настрой всего синтезатора
          </div>
          <div className="napevy">
            {NAPEVY.map((item) => (
              <button
                type="button"
                key={item.name}
                className={classnames('napev', { active: napev === item.name })}
                onClick={() => this.handleNapev(item.name)}
              >
                <span className="name">{item.name}</span>
                <span className="what">{item.hint}</span>
                <span className="tempo">{item.bpm} ударов в минуту</span>
              </button>
            ))}
          </div>
        </section>

        {/* ---------- голоса ---------- */}
        <h2 className="sectionTitle">Голоса</h2>
        <section className="voicesRow">
          {voices.map((voice) => (
            <VoicePanel
              key={voice.key}
              voice={voice}
              current={current[voice.key]}
              singing={singing[voice.key] > 0}
              handleToggleStep={this.handleToggleStep}
              handleDegree={this.handleDegree}
              handleKnob={this.handleKnob}
              handleMode={this.handleMode}
              handleVolume={this.handleVolume}
              handleMute={this.handleMute}
            />
          ))}
        </section>

        {/* ---------- хор и ритм ---------- */}
        <section className="lowerRow">
          <ChoirPanel
            choir={choir}
            singing={singing.choir > 0}
            handleLevel={this.handleChoirLevel}
            handleParam={this.handleChoirParam}
            handleMode={this.handleChoirMode}
          />
          <Rhythm
            grid={ritual}
            current={current.ritual}
            volume={ritualVolume}
            handleCell={this.handleCell}
            handlePreset={this.handlePreset}
            handleVolume={this.handleRitualVolume}
            handleListen={engine.playRitualSound}
          />
        </section>
      </div>
    )
  }
}
