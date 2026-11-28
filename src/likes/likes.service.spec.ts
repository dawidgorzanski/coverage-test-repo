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

describe('LikesService creation and lookup', () => {
  let service: LikesService;
  let likes: LikesRepository;
  let posts: PostsRepository;

  beforeEach(() => {
    likes = new LikesRepository();
    posts = new PostsRepository();
    posts.save({ id: 'p1', authorId: 'a1', title: 'Title', content: 'Body' });
    posts.save({ id: 'p2', authorId: 'a1', title: 'Other', content: 'Body' });
    service = new LikesService(likes, posts);
  });

  it('creates a like with an id and persists its fields', () => {
    const like = service.create('p1', 'bob');

    expect(like).toEqual({ id: expect.any(String), postId: 'p1', username: 'bob' });
    expect(like.id).not.toBe('');
    expect(likes.findById(like.id)).toEqual(like);
    expect(service.findOne(like.id)).toEqual(like);
    expect(service.findByPost('p1')).toEqual([like]);
    expect(service.findByPost('p2')).toEqual([]);
  });

  it('rejects duplicate likes from the same user on the same post', () => {
    const like = service.create('p1', 'bob');

    expect(() => service.create('p1', 'bob')).toThrow(
      new ConflictException('Post already liked by user'),
    );
    expect(service.findByPost('p1')).toEqual([like]);
  });

  it('allows different users to like the same post', () => {
    const first = service.create('p1', 'bob');
    const second = service.create('p1', 'alice');

    expect(second.username).toBe('alice');
    expect(second.id).not.toBe(first.id);
    expect(service.findByPost('p1')).toEqual([first, second]);
  });

  it('allows a user to like different posts', () => {
    const first = service.create('p1', 'bob');
    const second = service.create('p2', 'bob');

    expect(service.findByPost('p1')).toEqual([first]);
    expect(service.findByPost('p2')).toEqual([second]);
  });

  it('does not save a like for a missing post', () => {
    expect(() => service.create('missing', 'bob')).toThrow(
      new NotFoundException('Post missing not found'),
    );
    expect(likes.findAll()).toEqual([]);
  });

  it('throws when a like does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(
      new NotFoundException('Like missing not found'),
    );
  });

  it('removes only the requested like and allows liking again', () => {
    const like = service.create('p1', 'bob');
    const remaining = service.create('p1', 'alice');

    expect(service.remove(like.id)).toBeUndefined();

    expect(likes.findById(like.id)).toBeUndefined();
    expect(service.findByPost('p1')).toEqual([remaining]);
    expect(service.create('p1', 'bob')).toMatchObject({ postId: 'p1', username: 'bob' });
  });

  it('refuses to remove a missing like', () => {
    const remove = vi.spyOn(likes, 'delete');

    expect(() => service.remove('missing')).toThrow(NotFoundException);
    expect(remove).not.toHaveBeenCalled();
  });
});
