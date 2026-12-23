import { calculatePortfolio } from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator-test-setup';
import {
  activityDummyData,
  assetProfileDummyData
} from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator-test-utils';
import { Activity } from '@ghostfolio/common/interfaces';
import { PerformanceCalculationType } from '@ghostfolio/common/types/performance-calculation-type.type';

import { Big } from 'big.js';

describe('PortfolioCalculator', () => {
  describe('get current positions', () => {
    it('with BALN.SW buy and sell in two activities', async () => {
      const activities: Activity[] = [
        {
          ...activityDummyData,
          assetProfile: {
            ...assetProfileDummyData,
            currency: 'CHF',
            dataSource: 'YAHOO',
            name: 'Bâloise Holding AG',
            symbol: 'BALN.SW'
          },
          date: new Date('2021-11-22'),
          feeInAssetProfileCurrency: 1.55,
          feeInBaseCurrency: 1.55,
          quantity: 2,
          type: 'BUY',
          unitPriceInAssetProfileCurrency: 142.9
        },
        {
          ...activityDummyData,
          assetProfile: {
            ...assetProfileDummyData,
            currency: 'CHF',
            dataSource: 'YAHOO',
            name: 'Bâloise Holding AG',
            symbol: 'BALN.SW'
          },
          date: new Date('2021-11-30'),
          feeInAssetProfileCurrency: 1.65,
          feeInBaseCurrency: 1.65,
          quantity: 1,
          type: 'SELL',
          unitPriceInAssetProfileCurrency: 136.6
        },
        {
          ...activityDummyData,
          assetProfile: {
            ...assetProfileDummyData,
            currency: 'CHF',
            dataSource: 'YAHOO',
            name: 'Bâloise Holding AG',
            symbol: 'BALN.SW'
          },
          date: new Date('2021-11-30'),
          feeInAssetProfileCurrency: 0,
          feeInBaseCurrency: 0,
          quantity: 1,
          type: 'SELL',
          unitPriceInAssetProfileCurrency: 136.6
        }
      ];

      const {
        investments,
        investmentsByMonth,
        investmentsByYear,
        portfolioSnapshot
      } = await calculatePortfolio({
        calculationType: PerformanceCalculationType.ROAI,
        date: '2021-12-18',
        portfolio: { activities, userCurrency: 'CHF' }
      });

      expect(portfolioSnapshot).toMatchObject({
        currentValueInBaseCurrency: new Big('0'),
        errors: [],
        hasErrors: false,
        positions: [
          {
            activitiesCount: 3,
            averageInvestment: new Big('285.80000000000000396627'),
            averageInvestmentWithCurrencyEffect: new Big(
              '285.80000000000000396627'
            ),
            averagePrice: new Big('0'),
            currency: 'CHF',
            dataSource: 'YAHOO',
            dateOfFirstActivity: '2021-11-22',
            dividend: new Big('0'),
            dividendInBaseCurrency: new Big('0'),
            fee: new Big('3.2'),
            feeInBaseCurrency: new Big('3.2'),
            grossPerformance: new Big('-12.6'),
            grossPerformancePercentage: new Big('-0.04408677396780965649'),
            grossPerformancePercentageWithCurrencyEffect: new Big(
              '-0.04408677396780965649'
            ),
            grossPerformanceWithCurrencyEffect: new Big('-12.6'),
            investment: new Big('0'),
            investmentWithCurrencyEffect: new Big('0'),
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
    });
  });
});
