import { calculatePortfolio } from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator-test-setup';
import { getPerformanceByDateRange } from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator-test-utils';
import { PerformanceCalculationType } from '@ghostfolio/common/types/performance-calculation-type.type';

import { Big } from 'big.js';

describe('PortfolioCalculator', () => {
  describe('get current positions', () => {
    it('with BALN.SW buy and sell', async () => {
      const {
        investments,
        investmentsByMonth,
        investmentsByYear,
        portfolioCalculator,
        portfolioSnapshot
      } = await calculatePortfolio({
        calculationType: PerformanceCalculationType.ROAI,
        date: '2021-12-18',
        portfolio: 'baln-buy-and-sell.json',
        usePortfolioSnapshotCache: false
      });

      const performanceByDateRange = await getPerformanceByDateRange({
        portfolioCalculator,
        dateRanges: ['1d', 'max', 'ytd']
      });

      expect(portfolioSnapshot).toMatchObject({
        currentValueInBaseCurrency: new Big('0'),
        errors: [],
        hasErrors: false,
        positions: [
          {
            activitiesCount: 2,
            averageInvestment: new Big('285.8'),
            averageInvestmentWithCurrencyEffect: new Big('285.8'),
            averagePrice: new Big('0'),
            currency: 'CHF',
            dataSource: 'YAHOO',
            dateOfFirstActivity: '2021-11-22',
            dividend: new Big('0'),
            dividendInBaseCurrency: new Big('0'),
            fee: new Big('3.2'),
            feeInBaseCurrency: new Big('3.2'),
            grossPerformance: new Big('-12.6'),
            grossPerformancePercentage: new Big('-0.0440867739678096571'),
            grossPerformancePercentageWithCurrencyEffect: new Big(
              '-0.0440867739678096571'
            ),
            grossPerformanceWithCurrencyEffect: new Big('-12.6'),
            investment: new Big('0'),
            investmentWithCurrencyEffect: new Big('0'),
            netPerformance: new Big('-15.8'),
            netPerformancePercentage: new Big('-0.0552834149755073478'),
            netPerformancePercentageWithCurrencyEffectMap: {
              max: new Big('-0.0552834149755073478')
            },
            netPerformanceWithCurrencyEffectMap: {
              max: new Big('-15.8')
            },
            marketPrice: 148.9,
            marketPriceInBaseCurrency: 148.9,
            quantity: new Big('0'),
            symbol: 'BALN.SW',
            tags: [],
            valueInBaseCurrency: new Big('0')
          }
        ],
        totalFeesWithCurrencyEffect: new Big('3.2'),
        totalInterestWithCurrencyEffect: new Big('0'),
        totalInvestment: new Big('0'),
        totalInvestmentWithCurrencyEffect: new Big('0'),
        totalLiabilitiesWithCurrencyEffect: new Big('0')
      });

      expect(portfolioSnapshot.historicalData.at(-1)).toMatchObject(
        expect.objectContaining({
          netPerformance: -15.8,
          netPerformanceInPercentage: -0.05528341497550734703,
          netPerformanceInPercentageWithCurrencyEffect: -0.05528341497550734703,
          netPerformanceWithCurrencyEffect: -15.8,
          totalInvestment: 0,
          totalInvestmentValueWithCurrencyEffect: 0
        })
      );

      expect(investments).toEqual([
        { date: '2021-11-22', investment: new Big('285.8') },
        { date: '2021-11-30', investment: new Big('0') }
      ]);

      expect(investmentsByMonth).toEqual([
        { date: '2021-11-01', investment: 0 },
        { date: '2021-12-01', investment: 0 }
      ]);

      expect(investmentsByYear).toEqual([
        { date: '2021-01-01', investment: 0 }
      ]);

      expect(performanceByDateRange).toMatchObject({
        '1d': {
          date: '2021-12-18',
          netPerformance: 0,
          netPerformanceInPercentage: 0,
          netPerformanceInPercentageWithCurrencyEffect: 0,
          netPerformanceWithCurrencyEffect: 0,
          totalInvestmentValueWithCurrencyEffect: 0,
          valueWithCurrencyEffect: 0
        },
        max: {
          date: '2021-12-18',
          netPerformance: -15.8,
          netPerformanceInPercentage: -0.05528341497550735,
          netPerformanceInPercentageWithCurrencyEffect: -0.05528341497550735,
          netPerformanceWithCurrencyEffect: -15.8,
          totalInvestmentValueWithCurrencyEffect: 0,
          valueWithCurrencyEffect: 0
        },
        ytd: {
          date: '2021-12-18',
          netPerformance: -15.8,
          netPerformanceInPercentage: -0.05528341497550735,
          netPerformanceInPercentageWithCurrencyEffect: -0.05528341497550735,
          netPerformanceWithCurrencyEffect: -15.8,
          totalInvestmentValueWithCurrencyEffect: 0,
          valueWithCurrencyEffect: 0
        }
      });
    });
  });
});
