import classnames from 'classnames'
import React, { PureComponent } from 'react'

export default class Button extends PureComponent {
  constructor(props) {
    super(props)
  }

  render() {
    const { text, disabled, accent, title, handleClick } = this.props

    const classes = classnames({
      Button: true,
      accent: accent,
      disabled: disabled
    })

    return (
      <button
        type="button"
        className={classes}
        title={title}
        disabled={disabled}
        onClick={handleClick}
      >
        {text}
      </button>
    )
  }
}
