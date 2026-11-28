import type { CommentsService } from './comments.service.js';
import { CommentsController } from './comments.controller.js';

describe('CommentsController', () => {
  it('creates a comment via the service', () => {
    const result = { id: '1', postId: 'p1', username: 'bob', text: 'Hello' };
    const service = { create: vi.fn().mockReturnValue(result) } as unknown as CommentsService;

    expect(new CommentsController(service).create({ postId: 'p1', username: 'bob', text: 'Hello' })).toBe(result);
    expect(service.create).toHaveBeenCalledExactlyOnceWith('p1', 'bob', 'Hello');
  });

  it('lists comments via the service', () => {
    const results = [{ id: '1', postId: 'p1', username: 'bob', text: 'Hello' }];
    const service = { findByPost: vi.fn().mockReturnValue(results) } as unknown as CommentsService;

    expect(new CommentsController(service).findByPost('p1')).toBe(results);
    expect(service.findByPost).toHaveBeenCalledExactlyOnceWith('p1');
  });

  it('finds a comment by id via the service', () => {
    const result = { id: '1', postId: 'p1', username: 'bob', text: 'Hello' };
    const service = { findOne: vi.fn().mockReturnValue(result) } as unknown as CommentsService;

    expect(new CommentsController(service).findOne('1')).toBe(result);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('1');
  });

  it('updates a comment via the service', () => {
    const result = { id: '1', postId: 'p1', username: 'bob', text: 'Updated' };
    const service = { update: vi.fn().mockReturnValue(result) } as unknown as CommentsService;

    expect(new CommentsController(service).update('1', { text: 'Updated' })).toBe(result);
    expect(service.update).toHaveBeenCalledExactlyOnceWith('1', 'Updated');
  });

  it('removes a comment via the service', () => {
    const service = { remove: vi.fn() } as unknown as CommentsService;

    expect(new CommentsController(service).remove('1')).toBeUndefined();
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('1');
  });
});
