import { useRef } from 'react';
import type { PatternId } from '../../design/types';
import { usePatternPreview } from '../../hooks/usePatternPreview';
import type { PlanId } from '../../subscription/planTypes';
import { ProMark } from '../ProMark/ProMark';
import styles from './PatternCards.module.scss';

type PatternChoice = {
  id: PatternId | null;
  label: string;
  lockedPlan: PlanId | null;
};

type PatternCardsProps = {
  label: string;
  choices: PatternChoice[];
  value: PatternId | null;
  color: string;
  background: string;
  onSelect: (choice: PatternChoice) => void;
};

type PatternCardProps = {
  choice: PatternChoice;
  isActive: boolean;
  color: string;
  background: string;
  onSelect: (choice: PatternChoice) => void;
};

const PatternCard = ({ choice, isActive, color, background, onSelect }: PatternCardProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  usePatternPreview({ canvasRef, id: choice.id, color, background });

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isActive}
      className={styles.card}
      data-locked={choice.lockedPlan !== null}
      onClick={() => onSelect(choice)}
    >
      <canvas ref={canvasRef} className={styles.preview} aria-hidden="true" />
      <span className={styles.name}>{choice.label}</span>
      {choice.lockedPlan && <ProMark plan={choice.lockedPlan} className={styles.pro} />}
    </button>
  );
};

const PatternCards = ({ label, choices, value, color, background, onSelect }: PatternCardsProps) => {
  return (
    <div className={styles.cards} role="radiogroup" aria-label={label}>
      {choices.map((choice) => (
        <PatternCard
          key={choice.id ?? 'none'}
          choice={choice}
          isActive={choice.id === value}
          color={color}
          background={background}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
};

export { PatternCards, type PatternChoice };
