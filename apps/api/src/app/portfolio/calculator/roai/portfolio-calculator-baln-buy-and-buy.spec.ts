import { calculatePortfolio } from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator-test-setup';
import { PerformanceCalculationType } from '@ghostfolio/common/types/performance-calculation-type.type';

import { Big } from 'big.js';

describe('PortfolioCalculator', () => {
  describe('get current positions', () => {
    it('with BALN.SW buy and buy', async () => {
      const {
        investments,
        investmentsByMonth,
        investmentsByYear,
        portfolioSnapshot
      } = await calculatePortfolio({
        calculationType: PerformanceCalculationType.ROAI,
        date: '2021-12-18',
        portfolio: 'baln-buy-and-buy.json'
      });

      expect(portfolioSnapshot).toMatchObject({
        currentValueInBaseCurrency: new Big('595.6'),
        errors: [],
        hasErrors: false,
        positions: [
          {
            activitiesCount: 2,
            averageInvestment: new Big('474.93846153846153846154'),
            averageInvestmentWithCurrencyEffect: new Big(
              '474.93846153846153846154'
            ),
            averagePrice: new Big('139.75'),
            currency: 'CHF',
            dataSource: 'YAHOO',
            dateOfFirstActivity: '2021-11-22',
            dividend: new Big('0'),
            dividendInBaseCurrency: new Big('0'),
            fee: new Big('3.2'),
            feeInBaseCurrency: new Big('3.2'),
            grossPerformance: new Big('36.6'),
            grossPerformancePercentage: new Big('0.07706261539956593567'),
            grossPerformancePercentageWithCurrencyEffect: new Big(
              '0.07706261539956593567'
            ),
            grossPerformanceWithCurrencyEffect: new Big('36.6'),
            investment: new Big('559'),
            investmentWithCurrencyEffect: new Big('559'),
            netPerformance: new Big('33.4'),
            netPerformancePercentage: new Big('0.07032490039195361342'),
            netPerformancePercentageWithCurrencyEffectMap: {
              max: new Big('0.06986689805847808234')
            },
            netPerformanceWithCurrencyEffectMap: {
              max: new Big('33.4')
            },
            marketPrice: 148.9,
            marketPriceInBaseCurrency: 148.9,
            quantity: new Big('4'),
            symbol: 'BALN.SW',
            tags: [],
            valueInBaseCurrency: new Big('595.6')
          }
        ],
        totalFeesWithCurrencyEffect: new Big('3.2'),
        totalInterestWithCurrencyEffect: new Big('0'),
        totalInvestment: new Big('559'),
        totalInvestmentWithCurrencyEffect: new Big('559'),
        totalLiabilitiesWithCurrencyEffect: new Big('0')
      });

      expect(portfolioSnapshot.historicalData.at(-1)).toMatchObject(
        expect.objectContaining({
          netPerformance: 33.4,
          netPerformanceInPercentage: 0.07032490039195362,
          netPerformanceInPercentageWithCurrencyEffect: 0.07032490039195362,
          netPerformanceWithCurrencyEffect: 33.4,
          totalInvestment: 559,
          totalInvestmentValueWithCurrencyEffect: 559
        })
      );

      expect(investments).toEqual([
        { date: '2021-11-22', investment: new Big('285.8') },
        { date: '2021-11-30', investment: new Big('559') }
      ]);

      expect(investmentsByMonth).toEqual([
        { date: '2021-11-01', investment: 559 },
        { date: '2021-12-01', investment: 0 }
      ]);

      expect(investmentsByYear).toEqual([
        { date: '2021-01-01', investment: 559 }
      ]);
    });
  });
});
