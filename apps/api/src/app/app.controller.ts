import { ExchangeRateDataService } from '@ghostfolio/api/services/exchange-rate-data/exchange-rate-data.service';

import { Controller, OnModuleInit } from '@nestjs/common';

@Controller()
export class AppController implements OnModuleInit {
  public constructor(
    private readonly exchangeRateDataService: ExchangeRateDataService
  ) {}

  public onModuleInit() {
    void this.initialize();
  }

  private async initialize() {
    try {
      await this.exchangeRateDataService.initialize();
    } catch {}
  }
}
