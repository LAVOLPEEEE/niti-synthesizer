import classnames from 'classnames'
import React, { PureComponent } from 'react'
import { CREATURES } from '../../javascript/config.js'

// Кнопки-зазывалки: нажмёшь — существо выйдет из чащи и подаст голос
export default class CreaturePads extends PureComponent {
  constructor(props) {
    super(props)
  }

  render() {
    const { out, handleCall } = this.props

    const pads = CREATURES.map((creature) => (
      <button
        type="button"
        key={creature.key}
        className={classnames('pad', { out: out[creature.key] })}
        onClick={() => handleCall(creature.key)}
      >
        <span className="name">{creature.name}</span>
        <span className="what">{creature.what}</span>
      </button>
    ))

    return (
      <div className="CreaturePads">
        <div className="title">Позвать из чащи</div>
        <div className="pads">{pads}</div>
      </div>
    )
  }
}
