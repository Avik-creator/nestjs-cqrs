import { validate } from 'class-validator';
import { CreatePollDto } from './create-poll.dto';

describe('CreatePollDto', () => {
  it('should pass validation with valid data', async () => {
    const dto = new CreatePollDto();
    dto.name = 'Test Poll';
    dto.options = ['Option 1', 'Option 2', 'Option 3'];

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  describe('name validation', () => {
    it('should fail when name is empty', async () => {
      const dto = new CreatePollDto();
      dto.name = '';
      dto.options = ['Option 1', 'Option 2'];

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail when name is not a string', async () => {
      const dto = new CreatePollDto();
      (dto as any).name = 123;
      dto.options = ['Option 1', 'Option 2'];

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isString');
    });

    it('should pass with various valid names', async () => {
      const validNames = [
        'Simple Poll',
        'Complex Poll with Numbers 123',
        'Poll with Special Characters !@#$%',
        'Very Long Poll Name That Should Still Work Because There Is No Length Limit',
      ];

      for (const name of validNames) {
        const dto = new CreatePollDto();
        dto.name = name;
        dto.options = ['Option A', 'Option B'];

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
      }
    });
  });

  describe('options validation', () => {
    it('should fail when options is not an array', async () => {
      const dto = new CreatePollDto();
      dto.name = 'Test Poll';
      (dto as any).options = 'not an array';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isArray');
    });

    it('should fail when options array is empty', async () => {
      const dto = new CreatePollDto();
      dto.name = 'Test Poll';
      dto.options = [];

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('arrayMinSize');
    });

    it('should fail when options array has only one element', async () => {
      const dto = new CreatePollDto();
      dto.name = 'Test Poll';
      dto.options = ['Only One Option'];

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('arrayMinSize');
    });

    it('should pass when options array has exactly two elements', async () => {
      const dto = new CreatePollDto();
      dto.name = 'Test Poll';
      dto.options = ['Option 1', 'Option 2'];

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should pass when options array has more than two elements', async () => {
      const dto = new CreatePollDto();
      dto.name = 'Test Poll';
      dto.options = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5'];

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should handle options with various data types', async () => {
      // Note: class-validator doesn't validate array element types by default
      // but let's test that strings work
      const dto = new CreatePollDto();
      dto.name = 'Test Poll';
      dto.options = ['Valid String 1', 'Valid String 2', '123', 'true'];

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });

  describe('edge cases', () => {
    it('should fail when both name and options are invalid', async () => {
      const dto = new CreatePollDto();
      dto.name = '';
      dto.options = ['Only One'];

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(1); // Should have errors for both fields
    });

    it('should handle undefined values', async () => {
      const dto = new CreatePollDto();
      // Don't set any properties

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});