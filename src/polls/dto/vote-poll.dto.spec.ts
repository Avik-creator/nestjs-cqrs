import { validate } from 'class-validator';
import { VotePollDto } from './vote-poll.dto';

describe('VotePollDto', () => {
  it('should pass validation with valid data', async () => {
    const dto = new VotePollDto();
    dto.option = 'Valid Option';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  describe('option validation', () => {
    it('should fail when option is empty', async () => {
      const dto = new VotePollDto();
      dto.option = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail when option is not a string', async () => {
      const dto = new VotePollDto();
      (dto as any).option = 123;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isString');
    });

    it('should fail when option is null', async () => {
      const dto = new VotePollDto();
      dto.option = null as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail when option is undefined', async () => {
      const dto = new VotePollDto();
      // Don't set option

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should pass with various valid options', async () => {
      const validOptions = [
        'Yes',
        'No',
        'Maybe',
        'Option A',
        'Option with spaces',
        'Option-with-dashes',
        'Option_with_underscores',
        '123',
        'Special!@#$%',
        'Very long option name that should still be valid',
      ];

      for (const option of validOptions) {
        const dto = new VotePollDto();
        dto.option = option;

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
      }
    });
  });

  describe('edge cases', () => {
    it('should handle whitespace-only strings', async () => {
      const dto = new VotePollDto();
      dto.option = '   ';

      // This should pass because it's a non-empty string
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should handle single character options', async () => {
      const dto = new VotePollDto();
      dto.option = 'A';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should handle numeric strings', async () => {
      const dto = new VotePollDto();
      dto.option = '42';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });
});