import { learnAssets } from '../config/assets'

export function JunaMascot({ line, prompt }) {
  return (
    <div className="jl-mascot">
      <img
        className="jl-mascot-img"
        src={learnAssets.junaConversa}
        width={280}
        height={280}
        alt=""
        draggable={false}
      />
      <div className="jl-bubble">
        {line ? <p className="jl-juna-says">{line}</p> : null}
        {prompt ? <p className="jl-prompt">{prompt}</p> : null}
      </div>
    </div>
  )
}