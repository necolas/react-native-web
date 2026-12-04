# `dom-event-testing-library`

Dispatches the DOM event sequences that browsers produce for mouse, touch and pen input, in Vitest with jsdom.

## Setup

Release the pointers that a test leaves down, from a Vitest setup file:

```js
import { releasePointers } from 'dom-event-testing-library';
import { afterEach } from 'vitest';

afterEach(() => {
  releasePointers();
});
```

## Usage

```js
import { render } from '@testing-library/react';
import { domEvent } from 'dom-event-testing-library';
import { expect, test, vi } from 'vitest';

test.for(['mouse', 'touch', 'pen'])('press: %s', (pointerType) => {
  const onClick = vi.fn();
  const { container } = render(<button onClick={onClick} />);
  domEvent.press(container.firstChild, { pointerType });
  expect(onClick).toHaveBeenCalledOnce();
});
```

Each `domEvent` method takes a target (a node, `document` or `window`) and an optional payload, and runs inside React's `act`. The payload sets event properties, with `x` and `y` for `clientX` and `clientY`. `pointerType` defaults to `'mouse'`. Use a different `pointerId` for each finger of a multi-touch gesture.

## API

Methods that dispatch a browser sequence:

- `blur`, `focus`
- `contextmenu`
- `pointerdown`, `pointermove` (pointer down), `pointerup`, `pointercancel`
- `pointerover`, `pointerout`
- `press` (`pointerdown` then `pointerup`)

Methods that dispatch a single event:

- `click`, `keydown`, `keyup`
- `scroll`, `select`
- `selectionchange` (target defaults to `document`)

## Notes

- A touch or pen sequence stays on the target of its `pointerdown`. A move or release on another target throws.
- A touch or pen `contextmenu` is a long-press: the touch stays down until `pointerup`.
- A mouse `contextmenu` with `ctrlKey: true` follows macOS when `navigator.platform` is `'MacIntel'`:

  ```js
  import { vi } from 'vitest';

  vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
  ```
