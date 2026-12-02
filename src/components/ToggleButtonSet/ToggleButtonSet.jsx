import React, { PureComponent } from 'react'
import ToggleButton from '../ToggleButton/ToggleButton.jsx'

export default class ToggleButtonSet extends PureComponent {
  constructor(props) {
    super(props)
  }

  render() {
    const { title, options, hints, value, handleClick } = this.props
    const buttonElements = []

    options.forEach((option, i) => {
      buttonElements.push(
        <ToggleButton
          text={option}
          title={hints ? hints[i] : undefined}
          active={option === value}
          handleClick={() => handleClick(option)}
          key={i}
        />
      )
    })

    return (
      <div className="ToggleButtonSet">
        {title && <div className="title">{title}</div>}
        <div className="options">{buttonElements}</div>
      </div>
    )
  }
}
