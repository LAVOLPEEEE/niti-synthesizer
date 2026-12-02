import classnames from 'classnames'
import React, { PureComponent } from 'react'

// Общая рамка для всех блоков: заголовок, подсказка «что это», содержимое
export default class Panel extends PureComponent {
  constructor(props) {
    super(props)
  }

  render() {
    const { title, hint, actions, className, glowing, children } = this.props

    const classes = classnames('Panel', className, { glowing: glowing })

    return (
      <section className={classes}>
        <header className="panelHead">
          <h2>{title}</h2>
          {actions && <div className="actions">{actions}</div>}
        </header>
        {hint && <p className="panelHint">{hint}</p>}
        {children}
      </section>
    )
  }
}
