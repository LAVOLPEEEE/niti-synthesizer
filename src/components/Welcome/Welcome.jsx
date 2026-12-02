import React, { PureComponent } from 'react'
import Input from '../Input/Input.jsx'
import Button from '../Button/Button.jsx'

// Приветствие. Звук в браузере можно включить только после клика,
// поэтому синтезатор запускается кнопкой «Войти в лес».
export default class Welcome extends PureComponent {
  constructor(props) {
    super(props)
    this.state = { name: props.name || '' }
  }

  handleChangeName = (name) => {
    this.setState({ name })
  }

  handleSubmit = (e) => {
    e.preventDefault()
    this.props.handleEnter(this.state.name.trim())
  }

  render() {
    return (
      <div className="Welcome">
        <form className="card" onSubmit={this.handleSubmit}>
          <h2>Как звать тебя, девица?</h2>
          <p>
            Святочная ночь. Свечи в снегу ждут, лес слушает. Включи звук и
            входи.
          </p>
          <Input
            type="text"
            placeholder="Имя"
            value={this.state.name}
            handleChange={this.handleChangeName}
          />
          <div className="buttons">
            <button type="submit" className="Button accent">
              Войти в лес
            </button>
            <Button
              text="Пройти мимо"
              handleClick={() => this.props.handleEnter('')}
            />
          </div>
        </form>
      </div>
    )
  }
}
