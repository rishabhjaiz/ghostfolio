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
    it('with BALN.SW buy and sell before buy on the same day', async () => {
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
          quantity: 4,
          type: 'SELL',
          unitPriceInAssetProfileCurrency: 136.6
        },
        {
          ...activityDummyData,
          assetProfile: {
            ...assetProfileDummyData,
            currency: 'CHF',
            dataSource: 'EOD_HISTORICAL_DATA',
            name: 'Bâloise Holding AG',
            symbol: 'BALN.SW'
          },
          date: new Date('2021-11-30'),
          feeInAssetProfileCurrency: 0,
          feeInBaseCurrency: 0,
          quantity: 1,
          type: 'BUY',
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
          feeInAssetProfileCurrency: 1.55,
          feeInBaseCurrency: 1.55,
          quantity: 2,
          type: 'BUY',
          unitPriceInAssetProfileCurrency: 136.6
        }
      ];

      const { investments, portfolioSnapshot } = await calculatePortfolio({
        calculationType: PerformanceCalculationType.ROAI,
        date: '2021-12-18',
        portfolio: { activities, userCurrency: 'CHF' }
      });

      expect(portfolioSnapshot).toMatchObject({
        currentValueInBaseCurrency: new Big('148.9'),
        errors: [],
        hasErrors: false,
        positions: [
          {
            activitiesCount: 1,
            averageInvestment: new Big('136.6'),
            averagePrice: new Big('136.6'),
            currency: 'CHF',
            dataSource: 'EOD_HISTORICAL_DATA',
            fee: new Big('0'),
            grossPerformance: new Big('12.3'),
            investment: new Big('136.6'),
            netPerformance: new Big('12.3'),
            netPerformancePercentage: new Big('0.09004392386530014641'),
            quantity: new Big('1'),
            symbol: 'BALN.SW'
          },
          {
            activitiesCount: 3,
            averageInvestment: new Big('285.80000000000001551537'),
            averagePrice: new Big('0'),
            currency: 'CHF',
            dataSource: 'YAHOO',
            fee: new Big('4.75'),
            grossPerformance: new Big('-12.6'),
            investment: new Big('0'),
            netPerformance: new Big('-17.35'),
            netPerformancePercentage: new Big('-0.06070678796361091343'),
            quantity: new Big('0'),
            symbol: 'BALN.SW'
          }
        ],
        totalInvestment: new Big('136.6')
      });

      expect(portfolioSnapshot.historicalData.at(-1)).toMatchObject(
        expect.objectContaining({
          netPerformance: -5.05,
          totalInvestment: 136.6
        })
      );

      expect(investments).toEqual([
        { date: '2021-11-22', investment: new Big('285.8') },
        { date: '2021-11-30', investment: new Big('136.6') }
      ]);
    });
  });
});
