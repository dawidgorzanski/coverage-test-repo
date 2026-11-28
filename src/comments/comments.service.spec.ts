import { NotFoundException } from '@nestjs/common';
import { PostsRepository } from '../posts/posts.repository.js';
import { CommentsRepository } from './comments.repository.js';
import { CommentsService } from './comments.service.js';

describe('CommentsService', () => {
  it('returns no comments for a post without comments', () => {
    const service = new CommentsService(
      new CommentsRepository(),
      new PostsRepository(),
    );

    expect(service.findByPost('p1')).toEqual([]);
  });
});

describe('CommentsService operations', () => {
  let service: CommentsService;
  let comments: CommentsRepository;

  beforeEach(() => {
    const posts = new PostsRepository();
    posts.save({ id: 'p1', authorId: 'a1', title: 'Title', content: 'Body' });
    comments = new CommentsRepository();
    service = new CommentsService(comments, posts);
  });

  it('creates and persists a comment for an existing post', () => {
    const comment = service.create('p1', 'bob', 'Hello');

    expect(comment).toEqual({
      id: expect.any(String),
      postId: 'p1',
      username: 'bob',
      text: 'Hello',
    });
    expect(comment.id).not.toBe('');
    expect(comments.findById(comment.id)).toEqual(comment);
    expect(service.findOne(comment.id)).toEqual(comment);
  });

  it('refuses to create a comment for an unknown post', () => {
    expect(() => service.create('missing', 'bob', 'Hello')).toThrow(
      new NotFoundException('Post missing not found'),
    );
    expect(comments.findAll()).toEqual([]);
  });

  it('lists only comments belonging to the requested post', () => {
    const first = service.create('p1', 'bob', 'Hello');
    const second = service.create('p1', 'alice', 'Hi');
    comments.save({
      id: 'other',
      postId: 'p2',
      username: 'bob',
      text: 'Other',
    });

    expect(service.findByPost('p1')).toEqual([first, second]);
  });

  it('throws when a comment does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(
      new NotFoundException('Comment missing not found'),
    );
  });

  it('updates the text while preserving the comment identity and author', () => {
    const comment = service.create('p1', 'bob', 'Hello');
    const updated = service.update(comment.id, 'Updated');

    expect(updated).toEqual({ ...comment, text: 'Updated' });
    expect(comments.findById(comment.id)).toEqual(updated);
  });

  it('refuses to update an unknown comment without saving it', () => {
    expect(() => service.update('missing', 'Updated')).toThrow(
      NotFoundException,
    );
    expect(comments.findAll()).toEqual([]);
  });

  it('removes the requested comment while retaining other comments', () => {
    const comment = service.create('p1', 'bob', 'Hello');
    const other = service.create('p1', 'alice', 'Hi');

    expect(service.remove(comment.id)).toBeUndefined();

    expect(comments.findById(comment.id)).toBeUndefined();
    expect(service.findByPost('p1')).toEqual([other]);
  });

  it('refuses to remove an unknown comment', () => {
    const deleteSpy = vi.spyOn(comments, 'delete');

    expect(() => service.remove('missing')).toThrow(NotFoundException);
    expect(deleteSpy).not.toHaveBeenCalled();
  });
});
