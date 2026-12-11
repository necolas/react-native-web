/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { setImmediate } from 'node:timers';

import { assert, beforeEach, describe, expect, test, vi } from 'vitest';

import ImageLoader from '..';

const uri = 'https://test.com/img.jpg';

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

type FakeImage = {
  decode: () => Promise<void>;
  naturalHeight?: number;
  naturalWidth?: number;
  onerror?: (() => void) | null;
  onload?: ((event: object) => void) | null;
};

describe('modules/ImageLoader', () => {
  let images: Array<FakeImage>;

  function loadImage({ width = 0, height = 0 } = {}) {
    const image = images[0];
    assert(image != null);
    image.naturalWidth = width;
    image.naturalHeight = height;
    image.onload?.({});
    return image;
  }

  beforeEach(() => {
    images = [];
    vi.stubGlobal(
      'Image',
      vi.fn(function () {
        const image: FakeImage = { decode: () => Promise.resolve() };
        images.push(image);
        return image as unknown as HTMLImageElement;
      })
    );
  });

  test('load resolves with the image source and releases the image', async () => {
    const promise = ImageLoader.load(uri, ImageLoader.generateRequestId());
    const image = loadImage({ width: 100, height: 50 });
    await expect(promise).resolves.toEqual({
      nativeEvent: { source: { height: 50, uri, width: 100 } }
    });
    expect(image.onload).toBeNull();
    expect(image.onerror).toBeNull();
  });

  test('load rejects and releases the image on error', async () => {
    const promise = ImageLoader.load(uri, ImageLoader.generateRequestId());
    const image = images[0];
    assert(image != null);
    image.onerror?.();
    await expect(promise).rejects.toThrow(`Failed to load image: ${uri}`);
    expect(image.onload).toBeNull();
    expect(image.onerror).toBeNull();
  });

  test('load does not settle if aborted while the image decodes', async () => {
    const requestId = ImageLoader.generateRequestId();
    const onSettle = vi.fn();
    ImageLoader.load(uri, requestId).then(onSettle, onSettle);
    loadImage();
    ImageLoader.abort(requestId);
    await flushPromises();
    expect(onSettle).not.toHaveBeenCalled();
  });

  test('getSize resolves with the image size', async () => {
    const promise = ImageLoader.getSize(uri);
    loadImage({ width: 100, height: 50 });
    await expect(promise).resolves.toEqual({ width: 100, height: 50 });
  });

  test('getSize rejects when the image has no size', async () => {
    const promise = ImageLoader.getSize(uri);
    loadImage();
    await expect(promise).rejects.toThrow(
      `Failed to get size for image: ${uri}`
    );
  });

  test('getSize passes the error thrown by success to failure', async () => {
    const error = new Error('success failed');
    const success = vi.fn(() => {
      throw error;
    });
    const failure = vi.fn();
    void ImageLoader.getSize(uri, success, failure);
    loadImage({ width: 100, height: 50 });
    await flushPromises();
    expect(success).toHaveBeenCalledWith(100, 50);
    expect(failure).toHaveBeenCalledWith(error);
  });
});
