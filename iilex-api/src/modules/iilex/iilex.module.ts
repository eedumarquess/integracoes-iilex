import { Module, forwardRef } from '@nestjs/common';
import { IilexService } from './iilex.service';
import { LoggingModule } from '../../infrastructure/logging/logging.module';
import { ApplicationModule } from '../../application/application.module';

@Module({
  imports: [LoggingModule, forwardRef(() => ApplicationModule)],
  providers: [IilexService],
  exports: [IilexService],
})
export class IilexModule {}
