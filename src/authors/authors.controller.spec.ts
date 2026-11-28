import type { AuthorsService } from './authors.service.js';
import { AuthorsController } from './authors.controller.js';

describe('AuthorsController', () => {
  it('delegates create to the service', () => {
    const author = { id: 'a1', name: 'Ada' };
    const result = author;
    const service = {
      create: vi.fn().mockReturnValue(result),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).create({ name: 'Ada' })).toBe(result);
    expect(service.create).toHaveBeenCalledExactlyOnceWith('Ada');
  });

  it('delegates findAll to the service', () => {
    const author = { id: 'a1', name: 'Ada' };
    const result = [author];
    const service = {
      findAll: vi.fn().mockReturnValue(result),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).findAll()).toBe(result);
    expect(service.findAll).toHaveBeenCalledExactlyOnceWith();
  });

  it('delegates findOne to the service', () => {
    const author = { id: 'a1', name: 'Ada' };
    const result = author;
    const service = {
      findOne: vi.fn().mockReturnValue(result),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).findOne('a1')).toBe(result);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('a1');
  });

  it('delegates update to the service', () => {
    const author = { id: 'a1', name: 'Ada' };
    const result = author;
    const service = {
      update: vi.fn().mockReturnValue(result),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).update('a1', { name: 'Grace' })).toBe(
      result,
    );
    expect(service.update).toHaveBeenCalledExactlyOnceWith('a1', 'Grace');
  });

  it('delegates remove to the service', () => {
    const result = undefined;
    const service = {
      remove: vi.fn().mockReturnValue(result),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).remove('a1')).toBe(result);
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('a1');
  });
});
