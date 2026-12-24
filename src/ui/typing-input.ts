import { sounds } from '../audio/sounds';

export interface TypingInput {
  /** The hidden input that receives the kid's typing. */
  input: HTMLInputElement;
  /** Focuses the input, unless the reward playground is showing. */
  focusInput: () => void;
}

/**
 * Adds the hidden text input that receives the kid's typing to a game screen,
 * and wires the focus handling that keeps the on-screen keyboard up on phones
 * and tablets.
 * @param screen The game screen element. The input is appended to it, and taps
 *   anywhere on it refocus the input.
 * @param inReward Returns true while the reward playground is showing, when the
 *   input must stay unfocused.
 * @returns The input and a function that focuses it.
 */
export function createTypingInput(screen: HTMLElement, inReward: () => boolean): TypingInput {
  // Hidden input keeps the on-screen keyboard up on phones/tablets and is the
  // single source of typed text (so dead keys and composition work).
  const input = document.createElement('input');
  input.className = 'hidden-input';
  input.type = 'text';
  input.autocapitalize = 'off';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('autocorrect', 'off');
  input.setAttribute('aria-hidden', 'true');
  screen.appendChild(input);
  // Never focus during the reward playground — focus would summon the mobile
  // keyboard, and every toy tap would make it flicker hide/show.
  const focusInput = () => {
    if (inReward()) return;
    input.focus({ preventScroll: true });
  };
  screen.addEventListener('pointerdown', (ev) => {
    sounds.unlock();
    // Let real buttons and the mascot handle their own taps without stealing
    // focus mid-press; refocus right after.
    if ((ev.target as HTMLElement).closest('button, .mascot')) {
      window.setTimeout(focusInput, 50);
      return;
    }
    if (inReward()) return;
    // iOS hides the keyboard when the tap's default handling blurs the hidden
    // input, then ignores the later out-of-gesture refocus — so block the
    // default here and handle focus entirely inside the gesture.
    ev.preventDefault();
    // iOS also won't reopen a dismissed keyboard for focus() on an input that
    // is already focused; cycling blur→focus within the gesture forces it.
    if (document.activeElement === input) input.blur();
    input.focus({ preventScroll: true });
  });
  input.addEventListener('blur', () => window.setTimeout(focusInput, 100));

  return { input, focusInput };
}
