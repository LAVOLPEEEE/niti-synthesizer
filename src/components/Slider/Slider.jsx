import React, { PureComponent } from 'react'

export default class Slider extends PureComponent {
  constructor(props) {
    super(props)
    this.input = React.createRef()
  }

  handleChange = () => {
    const { property, handleChange } = this.props
    const value = this.input.current.valueAsNumber
    handleChange(property, value)
  }

  render() {
    const { name, hint, min, max, step, value, format } = this.props
    const shown = format
      ? format(value)
      : Math.round(((value - min) / (max - min)) * 100)

    return (
      <label className="Slider">
        <span className="head">
          <span className="title">{name}</span>
          <span className="value">{shown}</span>
        </span>

        <input
          ref={this.input}
          type="range"
          min={min}
          max={max}
          step={step || 0.01}
          value={value}
          onInput={this.handleChange}
          onChange={this.handleChange}
        />

        {hint && <span className="hint">{hint}</span>}
      </label>
    )
  }
}
