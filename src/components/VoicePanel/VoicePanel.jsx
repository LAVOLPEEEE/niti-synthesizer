import React, { PureComponent } from 'react'
import Panel from '../Panel/Panel.jsx'
import ToggleButton from '../ToggleButton/ToggleButton.jsx'
import ToggleButtonSet from '../ToggleButtonSet/ToggleButtonSet.jsx'
import Slider from '../Slider/Slider.jsx'
import Steps from '../Steps/Steps.jsx'

// Один голос: свои 8 шагов, свои ручки, громкость и «молчит / поёт»
export default class VoicePanel extends PureComponent {
  constructor(props) {
    super(props)
  }

  handleKnob = (prop, value) => {
    this.props.handleKnob(this.props.voice.key, prop, value)
  }

  handleVolume = (prop, value) => {
    this.props.handleVolume(this.props.voice.key, value)
  }

  handleMode = (name) => {
    this.props.handleMode(this.props.voice.key, name)
  }

  handleToggle = (step) => {
    this.props.handleToggleStep(this.props.voice.key, step)
  }

  handleDegree = (step, value) => {
    this.props.handleDegree(this.props.voice.key, step, value)
  }

  render() {
    const { voice, current, singing, handleMute } = this.props

    const knobs = voice.knobs.map((knob) => (
      <Slider
        key={knob.prop}
        name={knob.name}
        hint={knob.hint}
        property={knob.prop}
        min={knob.min}
        max={knob.max}
        value={voice.values[knob.prop]}
        handleChange={this.handleKnob}
      />
    ))

    const muteButton = (
      <ToggleButton
        text={voice.muted ? 'Молчит' : 'Поёт'}
        title="Выключить или включить голос"
        active={!voice.muted}
        handleClick={() => handleMute(voice.key)}
      />
    )

    return (
      <Panel
        className="VoicePanel"
        title={voice.name}
        hint={voice.about}
        actions={muteButton}
        glowing={singing}
      >
        {voice.modes && (
          <ToggleButtonSet
            title="Гласная"
            options={voice.modes.map((mode) => mode.name)}
            hints={voice.modes.map((mode) => mode.hint)}
            value={voice.mode}
            handleClick={this.handleMode}
          />
        )}

        <Steps
          on={voice.on}
          degrees={voice.degrees}
          current={current}
          handleToggle={this.handleToggle}
          handleDegree={this.handleDegree}
        />

        <div className="knobs">
          {knobs}
          <Slider
            name="Громкость"
            property="volume"
            min={0}
            max={1}
            value={voice.volume}
            handleChange={this.handleVolume}
          />
        </div>
      </Panel>
    )
  }
}
