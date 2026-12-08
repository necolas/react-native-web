/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use client';

import { useSyncExternalStore } from 'react';

import AppState, { type AppStateStatus } from '../AppState';

function subscribe(callback: () => void): () => void {
  const subscription = AppState.addEventListener('change', callback);
  return () => subscription.remove();
}

function getSnapshot(): AppStateStatus {
  return AppState.currentState;
}

function getServerSnapshot(): AppStateStatus {
  return 'active';
}

export default function useAppState(): AppStateStatus {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
