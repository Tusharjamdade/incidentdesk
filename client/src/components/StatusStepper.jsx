import { Check } from 'lucide-react'
import { STATUS_FLOW } from '../utils/constants'

export default function StatusStepper({ currentStatus }) {
  const currentIndex = STATUS_FLOW.indexOf(currentStatus)

  return (
    <ol className="stepper" aria-label="Incident lifecycle progress">
      {STATUS_FLOW.map((step, index) => {
        const isDone =
          index < currentIndex || currentStatus === 'Closed'
        const isCurrent =
          index === currentIndex && currentStatus !== 'Closed'

        const stateClass = isDone ? 'done' : isCurrent ? 'current' : ''

        return (
          <li
            key={step}
            className={`stepper-step ${stateClass}`.trim()}
            aria-current={index === currentIndex ? 'step' : undefined}
          >
            <span className="stepper-node" aria-hidden="true">
              {isDone ? <Check size={14} /> : index + 1}
            </span>
            <span className="stepper-label">{step}</span>
            {index < STATUS_FLOW.length - 1 && (
              <span className="stepper-line" aria-hidden="true" />
            )}
          </li>
        )
      })}
    </ol>
  )
}
