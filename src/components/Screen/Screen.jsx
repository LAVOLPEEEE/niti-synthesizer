import classnames from 'classnames'
import React, { PureComponent } from 'react'
import { CREATURES, VOICES } from '../../javascript/config.js'
import { getWaveform } from '../../javascript/engine.js'
import { BACK, FRONT } from '../../javascript/forest.js'

// Сцена: лес, нечисть, свечи голосов и зеркало хора.
// Свеча горит, пока её голос поёт. Зеркало светлеет, когда поёт хор.
export default class Screen extends PureComponent {
  constructor(props) {
    super(props)
    this.snow = React.createRef()
    this.mirror = React.createRef()
    this.flakes = Array.from({ length: 200 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.8,
      speed: 0.4 + Math.random(),
      phase: Math.random() * 100
    }))
  }

  componentDidMount() {
    this.resize = new ResizeObserver(this.fitCanvases)
    this.resize.observe(this.snow.current)
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    this.frame = requestAnimationFrame(this.animate)
  }

  componentWillUnmount() {
    cancelAnimationFrame(this.frame)
    this.resize.disconnect()
  }

  fitCanvases = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    ;[this.snow.current, this.mirror.current].forEach((canvas) => {
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
    })
    this.ratio = ratio
  }

  animate = () => {
    this.drawSnow()
    this.drawMirror()
    this.frame = requestAnimationFrame(this.animate)
  }

  drawSnow() {
    const canvas = this.snow.current
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    const wind = this.props.wind
    const slow = this.reducedMotion ? 0.25 : 1
    const count = Math.floor(40 + 160 * wind)

    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = 'rgba(240, 244, 246, 0.75)'

    for (let i = 0; i < count; i++) {
      const f = this.flakes[i]
      f.y += f.speed * (0.0009 + wind * 0.003) * slow
      f.x +=
        (Math.sin((f.y * 400 + f.phase) / 30) * 0.0004 +
          wind * 0.0025 * f.speed) *
        slow
      if (f.y > 1) {
        f.y = 0
        f.x = Math.random()
      }
      if (f.x > 1) f.x -= 1
      ctx.beginPath()
      ctx.arc(
        f.x * width,
        f.y * height,
        f.r * (this.ratio || 1),
        0,
        Math.PI * 2
      )
      ctx.fill()
    }
  }

  drawMirror() {
    const canvas = this.mirror.current
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    const wave = getWaveform()

    ctx.clearRect(0, 0, width, height)
    if (!wave) return

    let rms = 0
    for (let i = 0; i < wave.length; i++) rms += wave[i] * wave[i]
    rms = Math.sqrt(rms / wave.length)

    // в зеркале проступает силуэт, особенно в Нави
    const ghost = this.props.vision
      ? 0.7
      : Math.min(0.55, rms * 4) * (this.props.nav + 0.3)
    if (ghost > 0.02) {
      const glow = ctx.createRadialGradient(
        width / 2,
        height * 0.42,
        2,
        width / 2,
        height * 0.42,
        width * 0.45
      )
      glow.addColorStop(0, `rgba(225, 234, 238, ${ghost})`)
      glow.addColorStop(1, 'rgba(225, 234, 238, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.ellipse(
        width / 2,
        height * 0.45,
        width * 0.28,
        height * 0.36,
        0,
        0,
        Math.PI * 2
      )
      ctx.fill()
    }

    ctx.strokeStyle = 'rgba(220, 232, 236, 0.85)'
    ctx.lineWidth = 1.5 * (this.ratio || 1)
    ctx.beginPath()
    for (let i = 0; i < wave.length; i += 4) {
      const x = (i / wave.length) * width
      const y = height / 2 + wave[i] * height * 0.9
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  render() {
    const { singing, creaturesOut, nav, look, vision, story } = this.props
    const litCount = VOICES.filter((voice) => singing[voice.key] > 0).length

    const classes = classnames({ Screen: true, look: look })
    const styles = { '--nav': nav, '--glow': litCount / 3 }

    const creatures = CREATURES.map((creature) => (
      <g key={creature.key} transform={`translate(${creature.x} 484)`}>
        <g
          className={classnames('creature', {
            out: creaturesOut[creature.key]
          })}
          fill="#0d1315"
          dangerouslySetInnerHTML={{ __html: creature.svg }}
        />
      </g>
    ))

    const candles = VOICES.map((voice) => (
      <div
        key={voice.key}
        className={classnames('candle', voice.key, {
          lit: singing[voice.key] > 0
        })}
      >
        <span className="flame" />
        <span className="wick" />
        <span className="wax" />
        <span className="label">{voice.name}</span>
      </div>
    ))

    return (
      <div className={classes} style={styles}>
        <svg
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <g dangerouslySetInnerHTML={{ __html: BACK }} />
          {creatures}
          <g dangerouslySetInnerHTML={{ __html: FRONT }} />
          <rect className="navFog" width="1200" height="600" />
        </svg>

        <canvas className="snow" ref={this.snow} />

        <div
          className={classnames('mirror', {
            lit: singing.choir > 0,
            vision: vision
          })}
          title="Зеркало: здесь видна звуковая волна"
        >
          <canvas ref={this.mirror} />
          <span className="mirrorLabel">Хор</span>
        </div>

        <div className={classnames('story', { show: story })}>{story}</div>

        <div className="candles">{candles}</div>
      </div>
    )
  }
}
