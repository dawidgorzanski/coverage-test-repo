import type { LikesService } from './likes.service.js';
import { LikesController } from './likes.controller.js';

describe('LikesController', () => {
  it('creates a like via the service', () => {
    const item = { id: '1', postId: 'p1', username: 'bob' };
    const service = { create: vi.fn().mockReturnValue(item) } as unknown as LikesService;

    expect(new LikesController(service).create({ postId: 'p1', username: 'bob' })).toBe(item);
    expect(service.create).toHaveBeenCalledExactlyOnceWith('p1', 'bob');
  });

  it('lists likes via the service', () => {
    const items = [{ id: '1', postId: 'p1', username: 'bob' }];
    const service = { findByPost: vi.fn().mockReturnValue(items) } as unknown as LikesService;

    expect(new LikesController(service).findByPost('p1')).toBe(items);
    expect(service.findByPost).toHaveBeenCalledExactlyOnceWith('p1');
  });

  it('finds a like by id via the service', () => {
    const item = { id: '1', postId: 'p1', username: 'bob' };
    const service = { findOne: vi.fn().mockReturnValue(item) } as unknown as LikesService;

    expect(new LikesController(service).findOne('1')).toBe(item);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('1');
  });

  it('removes a like via the service', () => {
    const service = { remove: vi.fn() } as unknown as LikesService;

    expect(new LikesController(service).remove('1')).toBeUndefined();
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('1');
  });
});
