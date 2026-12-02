import classnames from 'classnames'
import React, { PureComponent } from 'react'

export default class ToggleButton extends PureComponent {
  constructor(props) {
    super(props)
  }

  render() {
    const { text, title, active, handleClick } = this.props

    const classes = classnames({
      ToggleButton: true,
      active: active
    })

    return (
      <button
        type="button"
        className={classes}
        title={title}
        aria-pressed={active}
        onClick={handleClick}
      >
        {text}
      </button>
    )
  }
}
