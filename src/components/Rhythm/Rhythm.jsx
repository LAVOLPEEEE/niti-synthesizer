import classnames from 'classnames'
import React, { PureComponent } from 'react'
import Panel from '../Panel/Panel.jsx'
import Button from '../Button/Button.jsx'
import Slider from '../Slider/Slider.jsx'
import { RITUAL, RITUAL_PRESETS } from '../../javascript/config.js'

// Ритм: каждый ряд — свой звук, каждая клетка — удар. Можно вести мышкой и закрашивать подряд.
export default class Rhythm extends PureComponent {
  constructor(props) {
    super(props)
    this.paint = null
  }

  componentDidMount() {
    window.addEventListener('pointerup', this.stopPaint)
  }

  componentWillUnmount() {
    window.removeEventListener('pointerup', this.stopPaint)
  }

  stopPaint = () => {
    this.paint = null
  }

  paintCell(element) {
    if (!element || !element.dataset || !element.dataset.row) return
    const { row, step } = element.dataset
    if (Boolean(this.props.grid[row][step]) !== this.paint) {
      this.props.handleCell(row, Number(step), this.paint)
    }
  }

  handlePointerDown = (e) => {
    const cell = e.target.closest('.beat')
    if (!cell) return
    e.preventDefault()
    const { row, step } = cell.dataset
    this.paint = !this.props.grid[row][step]
    this.paintCell(cell)
  }

  handlePointerMove = (e) => {
    if (this.paint === null) return
    this.paintCell(document.elementFromPoint(e.clientX, e.clientY))
  }

  render() {
    const { grid, current, volume, handlePreset, handleVolume, handleListen } =
      this.props

    const rows = RITUAL.map((row) => (
      <div className="row" key={row.key}>
        <button
          type="button"
          className="rowName"
          title={`${row.hint} — нажми, чтобы послушать`}
          onClick={() => handleListen(row.key)}
        >
          {row.name}
        </button>
        <div className="beats">
          {grid[row.key].map((on, step) => (
            <span
              key={step}
              data-row={row.key}
              data-step={step}
              className={classnames('beat', {
                on: on,
                current: current === step,
                bar: step % 4 === 0
              })}
            />
          ))}
        </div>
      </div>
    ))

    const presets = Object.keys(RITUAL_PRESETS).map((name) => (
      <Button key={name} text={name} handleClick={() => handlePreset(name)} />
    ))

    return (
      <Panel
        className="Rhythm"
        title="Ритм"
        hint="Нажимай клетки: игла идёт слева направо и играет каждый удар. Нажми на название ряда, чтобы услышать звук."
      >
        <div className="scroll">
          <div
            className="board"
            onPointerDown={this.handlePointerDown}
            onPointerMove={this.handlePointerMove}
          >
            {rows}
          </div>
        </div>

        <div className="bottom">
          <div className="presets">{presets}</div>
          <div className="volume">
            <Slider
              name="Громкость"
              property="volume"
              min={0}
              max={1}
              value={volume}
              handleChange={handleVolume}
            />
          </div>
        </div>
      </Panel>
    )
  }
}
