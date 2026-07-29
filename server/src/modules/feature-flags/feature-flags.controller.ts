import { Controller, Get, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { FeatureFlagsService } from './feature-flags.service';

@ApiTags('Feature Flags')
@Controller('feature-flags')
export class FeatureFlagsController {
  constructor(private readonly featureFlagsService: FeatureFlagsService) {}

  @Get()
  @ApiOperation({ summary: 'Get state of all system feature flags' })
  async getFlags() {
    const data = await this.featureFlagsService.getFlags();
    return {
      message: 'Feature flags retrieved',
      data,
    };
  }

  @Patch(':key/toggle')
  @ApiOperation({ summary: 'Toggle feature flag state' })
  async toggle(@Param('key') key: string) {
    const data = await this.featureFlagsService.toggleFlag(key);
    return {
      message: 'Feature flag updated',
      data,
    };
  }
}
