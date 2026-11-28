import type { AuthorsService } from './authors.service.js';
import { AuthorsController } from './authors.controller.js';

describe('AuthorsController', () => {
  it('creates a author via the service', () => {
    const result = { id: '1', name: 'Ada' };
    const service = { create: vi.fn().mockReturnValue(result) } as unknown as AuthorsService;

    expect(new AuthorsController(service).create({ name: 'Ada' })).toBe(result);
    expect(service.create).toHaveBeenCalledExactlyOnceWith('Ada');
  });

  it('lists authors via the service', () => {
    const results = [{ id: '1', name: 'Ada' }];
    const service = { findAll: vi.fn().mockReturnValue(results) } as unknown as AuthorsService;

    expect(new AuthorsController(service).findAll()).toBe(results);
    expect(service.findAll).toHaveBeenCalledExactlyOnceWith();
  });

  it('finds a author by id via the service', () => {
    const result = { id: '1', name: 'Ada' };
    const service = { findOne: vi.fn().mockReturnValue(result) } as unknown as AuthorsService;

    expect(new AuthorsController(service).findOne('1')).toBe(result);
    expect(service.findOne).toHaveBeenCalledExactlyOnceWith('1');
  });

  it('updates a author via the service', () => {
    const result = { id: '1', name: 'Grace' };
    const service = { update: vi.fn().mockReturnValue(result) } as unknown as AuthorsService;

    expect(new AuthorsController(service).update('1', { name: 'Grace' })).toBe(result);
    expect(service.update).toHaveBeenCalledExactlyOnceWith('1', 'Grace');
  });

  it('removes a author via the service', () => {
    const service = { remove: vi.fn() } as unknown as AuthorsService;

    expect(new AuthorsController(service).remove('1')).toBeUndefined();
    expect(service.remove).toHaveBeenCalledExactlyOnceWith('1');
  });
});
