import type { CommentsService } from './comments.service.js';
import { CommentsController } from './comments.controller.js';

describe('CommentsController', () => {
  it('delegates create to the service', () => {
    const comment = { id: 'c1', postId: 'p1', username: 'bob', text: 'Hello' };
    const result = comment;
    const service = {
      create: vi.fn().mockReturnValue(result),
    } as unknown as CommentsService;

    expect(
      new CommentsController(service).create({
        postId: 'p1',
        username: 'bob',
        text: 'Hello',
      }),
    ).toBe(result);
    expect(service.create).toHaveBeenCalledExactlyOnceWith(
      'p1',
      'bob',
      'Hello',
    );
  });

  it('delegates findByPost to the service', () => {
    const comment = { id: 'c1', postId: 'p1', username: 'bob', text: 'Hello' };
    const result = [comment];
    const service = {
      findByPost: vi.fn().mockReturnValue(result),
    } as unknown as CommentsService;

    expect(new CommentsController(service).findByPost('p1')).toBe(result);
    expect(service.findByPost).toHaveBeenCalledExactlyOnceWith('p1');
  });

  it('delegates findOne to the service', () => {
    const comment = { id: 'c1', postId: 'p1', username: 'bob', text: 'Hello' };
    const result = comment;
    const service = {
      findOne: vi.fn().mockReturnValue(result),
    } as unknown as CommentsService;

    expect(new CommentsController(service).findOne('c1')).toBe(result);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('c1');
  });

  it('delegates update to the service', () => {
    const comment = { id: 'c1', postId: 'p1', username: 'bob', text: 'Hello' };
    const result = comment;
    const service = {
      update: vi.fn().mockReturnValue(result),
    } as unknown as CommentsService;

    expect(
      new CommentsController(service).update('c1', { text: 'Updated' }),
    ).toBe(result);
    expect(service.update).toHaveBeenCalledExactlyOnceWith('c1', 'Updated');
  });

  it('delegates remove to the service', () => {
    const result = undefined;
    const service = {
      remove: vi.fn().mockReturnValue(result),
    } as unknown as CommentsService;

    expect(new CommentsController(service).remove('c1')).toBe(result);
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('c1');
  });
});
