import './StreakCounter.css'

interface Props {
  streak: number
}

export function StreakCounter({ streak }: Props) {
  const emChamas = streak >= 3

  return (
    <div className={`streak-counter ${emChamas ? 'streak-em-chamas' : ''}`}>
      <span className="streak-icone">{emChamas ? '🔥' : '✨'}</span>
      <span className="streak-valor">{streak}</span>
      <span className="streak-rotulo">streak</span>
    </div>
  )
}
