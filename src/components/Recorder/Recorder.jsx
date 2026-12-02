import classnames from 'classnames'
import React, { PureComponent } from 'react'

// Запись на бересту: пишет всё, что звучит, и даёт послушать и скачать
export default class Recorder extends PureComponent {
  constructor(props) {
    super(props)
    this.state = { seconds: 0 }
  }

  componentDidUpdate(prevProps) {
    if (this.props.recording && !prevProps.recording) {
      this.setState({ seconds: 0 })
      this.timer = setInterval(
        () => this.setState((s) => ({ seconds: s.seconds + 1 })),
        1000
      )
    }
    if (!this.props.recording && prevProps.recording) clearInterval(this.timer)
  }

  componentWillUnmount() {
    clearInterval(this.timer)
  }

  render() {
    const { recording, url, handleToggle } = this.props
    const { seconds } = this.state
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

    return (
      <div className={classnames('Recorder', { recording: recording })}>
        <button type="button" className="Button" onClick={handleToggle}>
          <span className="dot" />
          {recording ? `Остановить · ${time}` : 'Записать на бересту'}
        </button>
        {url && !recording && (
          <div className="result">
            <audio controls src={url} />
            <a className="Button" href={url} download="nit-zapis.webm">
              Скачать
            </a>
          </div>
        )}
      </div>
    )
  }
}
