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
  let posts: PostsRepository;

  beforeEach(() => {
    comments = new CommentsRepository();
    posts = new PostsRepository();
    posts.save({ id: 'p1', authorId: 'a1', title: 'Title', content: 'Body' });
    posts.save({ id: 'p2', authorId: 'a1', title: 'Other', content: 'Body' });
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

  it('refuses to create a comment for an unknown post without saving it', () => {
    expect(() => service.create('missing', 'bob', 'Hello')).toThrow(
      new NotFoundException('Post missing not found'),
    );
    expect(comments.findAll()).toEqual([]);
  });

  it('lists only comments for the requested post', () => {
    const first = service.create('p1', 'bob', 'Hello');
    const second = service.create('p1', 'alice', 'Hi');
    service.create('p2', 'bob', 'Other');

    expect(service.findByPost('p1')).toEqual([first, second]);
  });

  it('throws when a comment does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(
      new NotFoundException('Comment missing not found'),
    );
  });

  it('updates only the text and persists the comment', () => {
    const comment = service.create('p1', 'bob', 'Hello');

    expect(service.update(comment.id, 'Updated')).toEqual({
      ...comment,
      text: 'Updated',
    });
    expect(service.findOne(comment.id)).toEqual({
      ...comment,
      text: 'Updated',
    });
    expect(comments.findAll()).toHaveLength(1);
  });

  it('refuses to update a missing comment', () => {
    expect(() => service.update('missing', 'Updated')).toThrow(
      NotFoundException,
    );
    expect(comments.findAll()).toEqual([]);
  });

  it('removes only the requested comment', () => {
    const comment = service.create('p1', 'bob', 'Hello');
    const remaining = service.create('p1', 'alice', 'Hi');

    service.remove(comment.id);

    expect(comments.findById(comment.id)).toBeUndefined();
    expect(service.findByPost('p1')).toEqual([remaining]);
  });

  it('refuses to remove a missing comment and preserves existing comments', () => {
    const comment = service.create('p1', 'bob', 'Hello');

    expect(() => service.remove('missing')).toThrow(NotFoundException);
    expect(comments.findAll()).toEqual([comment]);
  });
});
