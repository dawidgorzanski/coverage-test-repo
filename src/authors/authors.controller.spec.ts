import type { AuthorsService } from './authors.service.js';
import { AuthorsController } from './authors.controller.js';

describe('AuthorsController', () => {
  it('creates a author via the service', () => {
    const author = { id: '1', name: 'Ada' };
    const service = {
      create: vi.fn().mockReturnValue(author),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).create({ name: 'Ada' })).toBe(author);
    expect(service.create).toHaveBeenCalledExactlyOnceWith('Ada');
  });

  it('lists authors via the service', () => {
    const authors = [{ id: '1', name: 'Ada' }];
    const service = {
      findAll: vi.fn().mockReturnValue(authors),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).findAll()).toBe(authors);
    expect(service.findAll).toHaveBeenCalledExactlyOnceWith();
  });

  it('finds a author via the service', () => {
    const author = { id: '1', name: 'Ada' };
    const service = {
      findOne: vi.fn().mockReturnValue(author),
    } as unknown as AuthorsService;

    expect(new AuthorsController(service).findOne('1')).toBe(author);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('1');
  });

  it('updates a author via the service', () => {
    const author = { ...{ id: '1', name: 'Ada' }, name: 'Updated' };
    const service = {
      update: vi.fn().mockReturnValue(author),
    } as unknown as AuthorsService;

    expect(
      new AuthorsController(service).update('1', { name: 'Updated' }),
    ).toBe(author);
    expect(service.update).toHaveBeenCalledExactlyOnceWith('1', 'Updated');
  });

  it('removes a author via the service', () => {
    const service = { remove: vi.fn() } as unknown as AuthorsService;

    expect(new AuthorsController(service).remove('1')).toBeUndefined();
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('1');
  });
});
