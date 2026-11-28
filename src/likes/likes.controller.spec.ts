import type { LikesService } from './likes.service.js';
import { LikesController } from './likes.controller.js';

describe('LikesController', () => {
  it('delegates create to the service', () => {
    const like = { id: 'l1', postId: 'p1', username: 'bob' };
    const result = like;
    const service = {
      create: vi.fn().mockReturnValue(result),
    } as unknown as LikesService;

    expect(
      new LikesController(service).create({ postId: 'p1', username: 'bob' }),
    ).toBe(result);
    expect(service.create).toHaveBeenCalledExactlyOnceWith('p1', 'bob');
  });

  it('delegates findByPost to the service', () => {
    const like = { id: 'l1', postId: 'p1', username: 'bob' };
    const result = [like];
    const service = {
      findByPost: vi.fn().mockReturnValue(result),
    } as unknown as LikesService;

    expect(new LikesController(service).findByPost('p1')).toBe(result);
    expect(service.findByPost).toHaveBeenCalledExactlyOnceWith('p1');
  });

  it('delegates findOne to the service', () => {
    const like = { id: 'l1', postId: 'p1', username: 'bob' };
    const result = like;
    const service = {
      findOne: vi.fn().mockReturnValue(result),
    } as unknown as LikesService;

    expect(new LikesController(service).findOne('l1')).toBe(result);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('l1');
  });

  it('delegates remove to the service', () => {
    const result = undefined;
    const service = {
      remove: vi.fn().mockReturnValue(result),
    } as unknown as LikesService;

    expect(new LikesController(service).remove('l1')).toBe(result);
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('l1');
  });
});
