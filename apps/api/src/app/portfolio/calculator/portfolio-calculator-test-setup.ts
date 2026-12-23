/// <reference types="jest" />
import { PortfolioCalculator } from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator';
import {
  createPortfolioCalculatorFactory,
  loadActivitiesFromExportFile,
  userDummyData
} from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator-test-utils';
import { CurrentRateServiceMock } from '@ghostfolio/api/app/portfolio/current-rate.service.mock';
import { parseRequiredDate } from '@ghostfolio/api/helper/date.test-utils';
import { PortfolioSnapshotServiceMock } from '@ghostfolio/api/services/queues/portfolio-snapshot/portfolio-snapshot.service.mock';
import { RedisCacheServiceMock } from '@ghostfolio/api/services/redis-cache/redis-cache.service.mock';
import { Activity, InvestmentItem } from '@ghostfolio/common/interfaces';
import { PortfolioSnapshot } from '@ghostfolio/common/models';
import { PerformanceCalculationType } from '@ghostfolio/common/types/performance-calculation-type.type';

// These mocks are active in each test file that imports this file
jest.mock('@ghostfolio/api/app/portfolio/current-rate.service', () => {
  return {
    CurrentRateService: jest.fn(() => CurrentRateServiceMock)
  };
});

jest.mock(
  '@ghostfolio/api/services/queues/portfolio-snapshot/portfolio-snapshot.service',
  () => {
    return {
      PortfolioSnapshotService: jest.fn(() => PortfolioSnapshotServiceMock)
    };
  }
);

jest.mock('@ghostfolio/api/services/redis-cache/redis-cache.service', () => {
  return {
    RedisCacheService: jest.fn(() => RedisCacheServiceMock)
  };
});

/**
 * Calculates a portfolio as if it were the given date. The activities are
 * either given or loaded from an export file in test/import/ok.
 */
export async function calculatePortfolio({
  calculationType,
  date,
  portfolio,
  usePortfolioSnapshotCache
}: {
  calculationType: PerformanceCalculationType;
  date: string;
  portfolio: string | { activities: Activity[]; userCurrency: string };
  usePortfolioSnapshotCache?: boolean;
}): Promise<{
  investments: ReturnType<PortfolioCalculator['getInvestments']>;
  investmentsByMonth: InvestmentItem[];
  investmentsByYear: InvestmentItem[];
  portfolioCalculator: PortfolioCalculator;
  portfolioSnapshot: PortfolioSnapshot;
}> {
  PortfolioSnapshotServiceMock.reset();
  RedisCacheServiceMock.reset();

  jest.useFakeTimers().setSystemTime(parseRequiredDate(date).getTime());

  const { activities, userCurrency } =
    typeof portfolio === 'string'
      ? loadActivitiesFromExportFile(portfolio)
      : portfolio;

  const portfolioCalculator =
    createPortfolioCalculatorFactory().createCalculator({
      activities,
      calculationType,
      usePortfolioSnapshotCache,
      currency: userCurrency,
      userId: userDummyData.id
    });

  const portfolioSnapshot = await portfolioCalculator.computeSnapshot();
  const { historicalData: data } = portfolioSnapshot;

  return {
    portfolioCalculator,
    portfolioSnapshot,
    investments: portfolioCalculator.getInvestments(),
    investmentsByMonth: portfolioCalculator.getInvestmentsByGroup({
      data,
      groupBy: 'month'
    }),
    investmentsByYear: portfolioCalculator.getInvestmentsByGroup({
      data,
      groupBy: 'year'
    })
  };
}
