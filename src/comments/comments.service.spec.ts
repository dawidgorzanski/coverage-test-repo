import { NotFoundException } from '@nestjs/common';
import { PostsRepository } from '../posts/posts.repository.js';
import { CommentsRepository } from './comments.repository.js';
import { CommentsService } from './comments.service.js';

describe('CommentsService', () => {
  it('returns no comments for a post without comments', () => {
    const service = new CommentsService(new CommentsRepository(), new PostsRepository());

    expect(service.findByPost('p1')).toEqual([]);
  });
});

describe('CommentsService mutations and lookups', () => {
  let service: CommentsService;
  let comments: CommentsRepository;

  beforeEach(() => {
    const posts = new PostsRepository();
    posts.save({ id: 'p1', authorId: 'a1', title: 'Title', content: 'Body' });
    posts.save({ id: 'p2', authorId: 'a1', title: 'Other', content: 'Body' });
    comments = new CommentsRepository();
    service = new CommentsService(comments, posts);
  });

  it('creates and persists comments with distinct ids', () => {
    const first = service.create('p1', 'bob', 'Hello');
    const second = service.create('p1', 'bob', 'Hello again');

    expect(first).toEqual({ id: expect.any(String), postId: 'p1', username: 'bob', text: 'Hello' });
    expect(first.id).not.toBe('');
    expect(second.id).not.toBe(first.id);
    expect(comments.findById(first.id)).toEqual(first);
    expect(service.findOne(first.id)).toEqual(first);
  });

  it('refuses to create a comment for an unknown post without saving it', () => {
    expect(() => service.create('missing', 'bob', 'Hello')).toThrow('Post missing not found');
    expect(comments.findAll()).toEqual([]);
  });

  it('returns only comments belonging to the requested post', () => {
    const first = service.create('p1', 'bob', 'Hello');
    service.create('p2', 'alice', 'Other post');
    const second = service.create('p1', 'alice', 'Reply');

    expect(service.findByPost('p1')).toEqual([first, second]);
  });

  it('throws when a comment does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
    expect(() => service.findOne('missing')).toThrow('Comment missing not found');
  });

  it('updates and persists text while preserving the other fields', () => {
    const comment = service.create('p1', 'bob', 'Hello');

    expect(service.update(comment.id, 'Updated')).toEqual({ ...comment, text: 'Updated' });
    expect(service.findOne(comment.id)).toEqual({ ...comment, text: 'Updated' });
  });

  it('refuses to update a missing comment without saving it', () => {
    expect(() => service.update('missing', 'Updated')).toThrow('Comment missing not found');
    expect(comments.findAll()).toEqual([]);
  });

  it('removes only the requested comment', () => {
    const first = service.create('p1', 'bob', 'Hello');
    const second = service.create('p1', 'alice', 'Reply');

    expect(service.remove(first.id)).toBeUndefined();
    expect(comments.findById(first.id)).toBeUndefined();
    expect(service.findByPost('p1')).toEqual([second]);
  });

  it('refuses to remove a missing comment without deleting anything', () => {
    const comment = service.create('p1', 'bob', 'Hello');
    const deleteSpy = vi.spyOn(comments, 'delete');

    expect(() => service.remove('missing')).toThrow('Comment missing not found');
    expect(deleteSpy).not.toHaveBeenCalled();
    expect(service.findByPost('p1')).toEqual([comment]);
  });
});
