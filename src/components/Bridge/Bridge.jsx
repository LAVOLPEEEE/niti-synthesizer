import classnames from 'classnames'
import React, { PureComponent } from 'react'
import { getRectWithoutBorder, clamp } from '../../javascript/utilities.js'

// Калинов мост — поверхность с бегунком, как Surface из шаблона курса.
// По горизонтали: от Яви к Нави. По вертикали: Фата — сколько эха вокруг.
export default class Bridge extends PureComponent {
  constructor(props) {
    super(props)
    this.state = { active: false }
    this.surface = React.createRef()
  }

  updatePosition = (e) => {
    const rect = getRectWithoutBorder(this.surface.current)
    const x = clamp(
      Math.round(((e.clientX - rect.left) / rect.width) * 100),
      0,
      100
    )
    const y = clamp(
      Math.round(((rect.bottom - e.clientY) / rect.height) * 100),
      0,
      100
    )
    this.props.handleChange([x, y])
  }

  handlePointerDown = (e) => {
    e.preventDefault()
    this.surface.current.setPointerCapture(e.pointerId)
    this.setState({ active: true })
    this.updatePosition(e)
  }

  handlePointerMove = (e) => {
    if (this.state.active) this.updatePosition(e)
  }

  handlePointerUp = () => {
    this.setState({ active: false })
  }

  handleKeyDown = (e) => {
    const [x, y] = this.props.position
    const moves = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, 5],
      ArrowDown: [0, -5]
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    this.props.handleChange([
      clamp(x + move[0], 0, 100),
      clamp(y + move[1], 0, 100)
    ])
  }

  render() {
    const [x, y] = this.props.position
    const place = x < 33 ? 'Явь' : x < 66 ? 'На мосту' : 'Навь'

    const classes = classnames({ Bridge: true, active: this.state.active })
    const thumbStyle = { left: `${x}%`, bottom: `${y}%` }
    const fogStyle = { opacity: 0.2 + (x / 100) * 0.8 }

    return (
      <div className={classes}>
        <div
          className="surface"
          ref={this.surface}
          tabIndex={0}
          role="slider"
          aria-label="Калинов мост: стрелки влево-вправо — Явь и Навь, вверх-вниз — фата"
          aria-valuenow={x}
          onPointerDown={this.handlePointerDown}
          onPointerMove={this.handlePointerMove}
          onPointerUp={this.handlePointerUp}
          onPointerCancel={this.handlePointerUp}
          onKeyDown={this.handleKeyDown}
        >
          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bridgeSky" x1="0" x2="1">
                <stop offset="0" stopColor="#7d8a90" />
                <stop offset=".55" stopColor="#3a464b" />
                <stop offset="1" stopColor="#101518" />
              </linearGradient>
              <linearGradient id="bridgeRiver" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3a0c0c" />
                <stop offset="1" stopColor="#07090a" />
              </linearGradient>
              <linearGradient id="bridgeFog" x1="0" x2="1">
                <stop offset=".3" stopColor="#cfd8dc" stopOpacity="0" />
                <stop offset="1" stopColor="#cfd8dc" stopOpacity=".55" />
              </linearGradient>
            </defs>
            <rect width="400" height="220" fill="url(#bridgeSky)" />
            <rect y="150" width="400" height="70" fill="url(#bridgeRiver)" />
            <path
              className="river"
              d="M110 170h40M200 182h60M150 200h50M260 166h30"
              stroke="#d4252c"
              strokeOpacity=".35"
              strokeWidth="1.5"
              strokeDasharray="10 14"
            />
            <path d="M0 220V122c40-4 70 4 92 16v82z" fill="#dfe5e8" />
            <path d="M400 220V122c-40-4-70 4-92 16v82z" fill="#263034" />
            <path
              d="M70 142Q200 70 330 142"
              stroke="#4a3424"
              strokeWidth="9"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M70 128Q200 56 330 128"
              stroke="#5b4130"
              strokeWidth="2.5"
              fill="none"
            />
            <rect
              width="400"
              height="220"
              fill="url(#bridgeFog)"
              style={fogStyle}
            />
          </svg>

          <span className="edge left">Явь</span>
          <span className="edge right">Навь</span>
          <span className="edge top">густая фата ↑</span>

          <span className="thumb" style={thumbStyle} />
        </div>

        <div className="readout">
          <span>
            Сейчас: <b>{place}</b>
          </span>
          <span>Фата: {y}%</span>
        </div>
      </div>
    )
  }
}
