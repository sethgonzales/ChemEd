import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '~/utils/cn';
import { PIXEL_CONTROL } from '~/utils/pixel';

// pointer and key events, for buttons that act while held (see useHold)
type HoldEvents = Pick<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | 'onPointerDown'
  | 'onPointerUp'
  | 'onPointerLeave'
  | 'onPointerCancel'
  | 'onKeyDown'
  | 'onKeyUp'
  | 'onBlur'
  | 'onContextMenu'
>;

interface Props extends HoldEvents {
  onClick?: () => void;
  type?: 'button' | 'submit'; // submit for buttons that send a form
  children: ReactNode;
  pressed?: boolean; // highlighted, and announced as a toggle when set
  outline?: boolean; // highlight a pressed button with an accent outline, not a fill
  main?: boolean; // the one main action: filled with the accent
  expanded?: boolean; // opens a panel: announced as open or closed when set
  disabled?: boolean;
}

export default function Button({
  onClick,
  children,
  pressed,
  outline = false,
  main = false,
  expanded,
  disabled,
  type = 'button',
  ...events
}: Props) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      aria-expanded={expanded}
      disabled={disabled}
      onClick={onClick}
      {...events}
      className={cn(
        PIXEL_CONTROL,
        'px-3 pt-2 pb-2.5 text-base cursor-pointer',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        (pressed && !outline) || main
          ? 'bg-secondary-500 text-text-secondary'
          : 'bg-primary-700 hover:bg-primary-800 text-white',
        // an inset ring, as the pixel corners' clip-path cuts an outline off;
        // it stacks with the button's own shadow
        pressed && outline && 'ring-4 ring-inset ring-secondary-500',
      )}
    >
      {children}
    </button>
  );
}
