import { Fragment } from 'react';
import { richTextUtils, type Segment } from './utils/richTextUtils';
import styles from './RichText.module.scss';

type RichTextProps = {
  text: string;
};

const RichText = ({ text }: RichTextProps) => {
  const lines = richTextUtils.parse(text);

  return (
    <>
      {lines.map((segments, lineIndex) => {
        return (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {segments.map((segment, index) => {
              return <SegmentView key={index} segment={segment} />;
            })}
          </Fragment>
        );
      })}
    </>
  );
};

type SegmentViewProps = {
  segment: Segment;
};

const SegmentView = ({ segment }: SegmentViewProps) => {
  if (segment.kind === 'accent') return <mark className={styles.accent}>{segment.text}</mark>;
  if (segment.kind === 'mute') return <span className={styles.mute}>{segment.text}</span>;
  return <>{segment.text}</>;
};

export { RichText };
