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

describe('CommentsService mutations and lookup', () => {
  let service: CommentsService;
  let comments: CommentsRepository;
  let posts: PostsRepository;

  beforeEach(() => {
    comments = new CommentsRepository();
    posts = new PostsRepository();
    posts.save({ id: 'p1', authorId: 'a1', title: 'Title', content: 'Body' });
    service = new CommentsService(comments, posts);
  });

  it('creates comments with distinct ids and persists their fields', () => {
    const first = service.create('p1', 'bob', 'Hello');
    const second = service.create('p1', 'bob', 'Another comment');

    expect(first).toEqual({ id: expect.any(String), postId: 'p1', username: 'bob', text: 'Hello' });
    expect(first.id).not.toBe('');
    expect(second.id).not.toBe(first.id);
    expect(comments.findById(first.id)).toEqual(first);
    expect(service.findOne(first.id)).toEqual(first);
    expect(service.findByPost('p1')).toEqual([first, second]);
    expect(service.findByPost('other')).toEqual([]);
  });

  it('refuses to create a comment for an unknown post', () => {
    expect(() => service.create('missing', 'bob', 'Hello')).toThrow(
      new NotFoundException('Post missing not found'),
    );
    expect(comments.findAll()).toEqual([]);
  });

  it('throws when a comment does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(
      new NotFoundException('Comment missing not found'),
    );
  });

  it('updates the text while preserving the comment identity and ownership', () => {
    const comment = service.create('p1', 'bob', 'Hello');

    expect(service.update(comment.id, 'Updated')).toEqual({ ...comment, text: 'Updated' });
    expect(service.findOne(comment.id)).toEqual({ ...comment, text: 'Updated' });
  });

  it('refuses to update a missing comment without creating one', () => {
    expect(() => service.update('missing', 'Updated')).toThrow(NotFoundException);
    expect(comments.findAll()).toEqual([]);
  });

  it('removes only the requested comment', () => {
    const comment = service.create('p1', 'bob', 'Hello');
    const remaining = service.create('p1', 'alice', 'Keep me');

    expect(service.remove(comment.id)).toBeUndefined();

    expect(comments.findById(comment.id)).toBeUndefined();
    expect(service.findByPost('p1')).toEqual([remaining]);
  });

  it('refuses to remove a missing comment', () => {
    const remove = vi.spyOn(comments, 'delete');

    expect(() => service.remove('missing')).toThrow(NotFoundException);
    expect(remove).not.toHaveBeenCalled();
  });
});
