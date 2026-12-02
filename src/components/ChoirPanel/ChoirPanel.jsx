import React, { PureComponent } from 'react'
import Panel from '../Panel/Panel.jsx'
import Slider from '../Slider/Slider.jsx'
import ToggleButtonSet from '../ToggleButtonSet/ToggleButtonSet.jsx'
import { CHOIR_GROUPS } from '../../javascript/config.js'

// Хор Нави поёт сам: выбирает ноты из лада и меняет «аккорд» раз в несколько тактов.
// Ползунками решаешь, сколько голосов тянут «А», «О» и «У».
export default class ChoirPanel extends PureComponent {
  constructor(props) {
    super(props)
  }

  render() {
    const { choir, singing, handleLevel, handleParam, handleMode } = this.props
    const modes = { Тянет: 'hold', Чеканит: 'chant' }
    const modeName = choir.mode === 'chant' ? 'Чеканит' : 'Тянет'

    const groups = CHOIR_GROUPS.map((group, i) => (
      <Slider
        key={group.vowel}
        name={`Тянут «${group.vowel}»`}
        property={i}
        min={0}
        max={1}
        value={choir.levels[i]}
        handleChange={handleLevel}
      />
    ))

    return (
      <Panel
        className="ChoirPanel"
        title="Хор Нави"
        hint="Хор поёт сам, пока горят свечи: тянет долгие ноты или чеканит короткими выкриками."
        glowing={singing}
      >
        <ToggleButtonSet
          title="Как поёт"
          options={Object.keys(modes)}
          hints={['долгие ноты', 'короткие выкрики аккордом под ритм']}
          value={modeName}
          handleClick={(name) => handleMode(modes[name])}
        />
        <div className="grid">
          {groups}
          <Slider
            name="Тревога"
            hint="хор начинает хрипеть"
            property="anxiety"
            min={0}
            max={1}
            value={choir.anxiety}
            handleChange={handleParam}
          />
          <Slider
            name="Простор"
            hint="как далеко разносится"
            property="space"
            min={0}
            max={1}
            value={choir.space}
            handleChange={handleParam}
          />
        </div>
      </Panel>
    )
  }
}
