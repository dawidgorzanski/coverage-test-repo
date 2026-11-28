import { ConflictException, NotFoundException } from '@nestjs/common';
import { PostsRepository } from '../posts/posts.repository.js';
import { LikesRepository } from './likes.repository.js';
import { LikesService } from './likes.service.js';

describe('LikesService', () => {
  it('refuses to like an unknown post', () => {
    const service = new LikesService(new LikesRepository(), new PostsRepository());

    expect(() => service.create('missing', 'bob')).toThrow(NotFoundException);
  });
});

describe('LikesService mutations and lookups', () => {
  let service: LikesService;
  let likes: LikesRepository;

  beforeEach(() => {
    const posts = new PostsRepository();
    posts.save({ id: 'p1', authorId: 'a1', title: 'Title', content: 'Body' });
    posts.save({ id: 'p2', authorId: 'a1', title: 'Other', content: 'Body' });
    likes = new LikesRepository();
    service = new LikesService(likes, posts);
  });

  it('creates and persists likes with distinct ids', () => {
    const first = service.create('p1', 'bob');
    const second = service.create('p1', 'alice');

    expect(first).toEqual({ id: expect.any(String), postId: 'p1', username: 'bob' });
    expect(first.id).not.toBe('');
    expect(second.id).not.toBe(first.id);
    expect(likes.findById(first.id)).toEqual(first);
    expect(service.findOne(first.id)).toEqual(first);
  });

  it('rejects a duplicate like without changing existing likes', () => {
    const like = service.create('p1', 'bob');

    expect(() => service.create('p1', 'bob')).toThrow(ConflictException);
    expect(() => service.create('p1', 'bob')).toThrow('Post already liked by user');
    expect(likes.findAll()).toEqual([like]);
  });

  it('allows the same user to like different posts and filters by post', () => {
    const first = service.create('p1', 'bob');
    const second = service.create('p2', 'bob');

    expect(service.findByPost('p1')).toEqual([first]);
    expect(service.findByPost('p2')).toEqual([second]);
    expect(service.findByPost('missing')).toEqual([]);
  });

  it('does not save a like for an unknown post', () => {
    expect(() => service.create('missing', 'bob')).toThrow('Post missing not found');
    expect(likes.findAll()).toEqual([]);
  });

  it('throws when a like does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
    expect(() => service.findOne('missing')).toThrow('Like missing not found');
  });

  it('removes only the requested like and allows the user to like again', () => {
    const first = service.create('p1', 'bob');
    const second = service.create('p1', 'alice');

    expect(service.remove(first.id)).toBeUndefined();
    expect(likes.findById(first.id)).toBeUndefined();
    expect(service.findByPost('p1')).toEqual([second]);
    expect(service.create('p1', 'bob')).toMatchObject({ postId: 'p1', username: 'bob' });
  });

  it('refuses to remove a missing like without deleting anything', () => {
    const like = service.create('p1', 'bob');
    const deleteSpy = vi.spyOn(likes, 'delete');

    expect(() => service.remove('missing')).toThrow('Like missing not found');
    expect(deleteSpy).not.toHaveBeenCalled();
    expect(service.findByPost('p1')).toEqual([like]);
  });
});
