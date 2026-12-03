import { transitionConfig } from '../config/transitionConfig';
import { routeUtils } from '../routes/utils/routeUtils';
import { asyncUtils } from '../utils/asyncUtils';
import { screenMotionUtils } from './screenMotionUtils';
import { transitionTargets } from './transitionTargets';
import type { DesignTransition } from './types';

const BLUR_SCALE = 1.04;
const HOLD_OPACITY = 0.25;
const OPEN_SHARES = { homeBlur: 0.5, homeFadeOut: 0.15, editorReveal: 0.6 };
const CLOSE_SHARES = { editorBlur: 0.4, homeReveal: 0.6 };
const SHARP: Keyframe = { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' };
const BLURRED: Keyframe = { opacity: 0, transform: `scale(${BLUR_SCALE})`, filter: 'blur(6px)' };

const frames = (isLowEnd: boolean, from: Keyframe, to: Keyframe) => {
  return isLowEnd ? [{ opacity: from.opacity }, { opacity: to.opacity }] : [from, to];
};

const open = async ({ duration, isLowEnd, apply, prepare }: DesignTransition) => {
  const home = transitionTargets.findScreen('home');
  const hold = frames(isLowEnd, SHARP, { ...BLURRED, opacity: HOLD_OPACITY });
  await Promise.all([
    screenMotionUtils.animate(home, hold, { duration: duration * OPEN_SHARES.homeBlur, fill: 'forwards' }),
    asyncUtils.settleWithin(prepare(), transitionConfig.waitForDataMs),
  ]);
  await screenMotionUtils.animate(home, [{ opacity: HOLD_OPACITY }, { opacity: 0 }], {
    duration: duration * OPEN_SHARES.homeFadeOut,
    fill: 'forwards',
  });
  apply();
  routeUtils.restoreScroll();

  const editor = transitionTargets.findScreen('design');
  screenMotionUtils.hide(editor);
  await asyncUtils.waitFor(transitionTargets.findStage, transitionConfig.waitForScreenMs);
  screenMotionUtils.show(editor);
  await screenMotionUtils.animate(editor, frames(isLowEnd, BLURRED, SHARP), {
    duration: duration * OPEN_SHARES.editorReveal,
    fill: 'backwards',
  });
  screenMotionUtils.reset(editor);
};

const close = async ({ cardId, duration, isLowEnd, apply }: DesignTransition) => {
  const editor = transitionTargets.findScreen('design');
  await screenMotionUtils.animate(editor, frames(isLowEnd, SHARP, BLURRED), {
    duration: duration * CLOSE_SHARES.editorBlur,
    fill: 'forwards',
  });
  apply();

  const home = transitionTargets.findScreen('home');
  screenMotionUtils.hide(home);
  await asyncUtils.waitFor(() => transitionTargets.findCard(cardId), transitionConfig.waitForScreenMs);
  routeUtils.restoreScroll();
  screenMotionUtils.show(home);
  await screenMotionUtils.animate(home, frames(isLowEnd, BLURRED, SHARP), {
    duration: duration * CLOSE_SHARES.homeReveal,
    fill: 'backwards',
  });
  screenMotionUtils.reset(home);
  routeUtils.restoreScroll();
};

const designBlurUtils = {
  open,
  close,
};

export { designBlurUtils };
