import * as types from '@remotemic/types';

describe('Mobile App Setup', () => {
  it('should have Jest configured correctly', () => {
    expect(true).toBe(true);
  });

  it('should be able to import from @remotemic/types', () => {
    // This test verifies the workspace integration works
    expect(types).toBeDefined();
    // Verify key types exist
    expect(typeof types).toBe('object');
  });
});
