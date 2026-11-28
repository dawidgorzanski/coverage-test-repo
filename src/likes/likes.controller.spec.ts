import type { LikesService } from './likes.service.js';
import { LikesController } from './likes.controller.js';

describe('LikesController', () => {
  it('creates a like via the service', () => {
    const like = { id: '1', postId: 'p1', username: 'bob' };
    const service = {
      create: vi.fn().mockReturnValue(like),
    } as unknown as LikesService;

    expect(
      new LikesController(service).create({ postId: 'p1', username: 'bob' }),
    ).toBe(like);
    expect(service.create).toHaveBeenCalledExactlyOnceWith('p1', 'bob');
  });

  it('lists likes via the service', () => {
    const likes = [{ id: '1', postId: 'p1', username: 'bob' }];
    const service = {
      findByPost: vi.fn().mockReturnValue(likes),
    } as unknown as LikesService;

    expect(new LikesController(service).findByPost('p1')).toBe(likes);
    expect(service.findByPost).toHaveBeenCalledExactlyOnceWith('p1');
  });

  it('finds a like via the service', () => {
    const like = { id: '1', postId: 'p1', username: 'bob' };
    const service = {
      findOne: vi.fn().mockReturnValue(like),
    } as unknown as LikesService;

    expect(new LikesController(service).findOne('1')).toBe(like);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('1');
  });

  it('removes a like via the service', () => {
    const service = { remove: vi.fn() } as unknown as LikesService;

    expect(new LikesController(service).remove('1')).toBeUndefined();
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('1');
  });
});
