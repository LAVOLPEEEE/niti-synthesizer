import classnames from 'classnames'
import React, { PureComponent } from 'react'

// Восемь шагов голоса. Нажми клетку — шаг зазвучит. Ползунок под ней — высота ноты (ступень лада 1–8).
export default class Steps extends PureComponent {
  constructor(props) {
    super(props)
  }

  render() {
    const { on, degrees, current, handleToggle, handleDegree } = this.props

    const steps = on.map((isOn, i) => (
      <div className="Step" key={i}>
        <button
          type="button"
          className={classnames('cell', {
            active: isOn,
            current: current === i
          })}
          aria-pressed={Boolean(isOn)}
          aria-label={`Шаг ${i + 1}`}
          onClick={() => handleToggle(i)}
        />
        <input
          className="pitch"
          type="range"
          min={0}
          max={7}
          step={1}
          value={degrees[i]}
          aria-label={`Шаг ${i + 1}: высота ноты`}
          onChange={(e) => handleDegree(i, e.target.valueAsNumber)}
        />
        <span className="degree">{degrees[i] + 1}</span>
      </div>
    ))

    return <div className="Steps">{steps}</div>
  }
}
