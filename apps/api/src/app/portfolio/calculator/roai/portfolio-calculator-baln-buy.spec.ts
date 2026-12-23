import { calculatePortfolio } from '@ghostfolio/api/app/portfolio/calculator/portfolio-calculator-test-setup';
import { PerformanceCalculationType } from '@ghostfolio/common/types/performance-calculation-type.type';

import { Big } from 'big.js';

describe('PortfolioCalculator', () => {
  describe('get current positions', () => {
    it('with BALN.SW buy', async () => {
      const {
        investments,
        investmentsByMonth,
        investmentsByYear,
        portfolioSnapshot
      } = await calculatePortfolio({
        calculationType: PerformanceCalculationType.ROAI,
        date: '2021-12-18',
        portfolio: 'baln-buy.json'
      });

      const historicalDataDates = portfolioSnapshot.historicalData.map(
        ({ date }) => {
          return date;
        }
      );

      expect(portfolioSnapshot).toMatchObject({
        currentValueInBaseCurrency: new Big('297.8'),
        errors: [],
        hasErrors: false,
        positions: [
          {
            activitiesCount: 1,
            averageInvestment: new Big('273.2'),
            averageInvestmentWithCurrencyEffect: new Big('273.2'),
            averagePrice: new Big('136.6'),
            currency: 'CHF',
            dataSource: 'YAHOO',
            dateOfFirstActivity: '2021-11-30',
            dividend: new Big('0'),
            dividendInBaseCurrency: new Big('0'),
            fee: new Big('1.55'),
            feeInBaseCurrency: new Big('1.55'),
            grossPerformance: new Big('24.6'),
            grossPerformancePercentage: new Big('0.09004392386530014641'),
            grossPerformancePercentageWithCurrencyEffect: new Big(
              '0.09004392386530014641'
            ),
            grossPerformanceWithCurrencyEffect: new Big('24.6'),
            investment: new Big('273.2'),
            investmentWithCurrencyEffect: new Big('273.2'),
            netPerformance: new Big('23.05'),
            netPerformancePercentage: new Big('0.08437042459736456808'),
            netPerformancePercentageWithCurrencyEffectMap: {
              max: new Big('0.08437042459736456808')
            },
            netPerformanceWithCurrencyEffectMap: {
              '1d': new Big('10.00'), // 2 * (148.9 - 143.9) -> no fees in this time period
              '1y': new Big('23.05'), // 2 * (148.9 - 136.6) - 1.55
              '5y': new Big('23.05'), // 2 * (148.9 - 136.6) - 1.55
              max: new Big('23.05'), // 2 * (148.9 - 136.6) - 1.55
              mtd: new Big('24.60'), // 2 * (148.9 - 136.6) -> no fees in this time period
              wtd: new Big('13.80'), // 2 * (148.9 - 142.0) -> no fees in this time period
              ytd: new Big('23.05') // 2 * (148.9 - 136.6) - 1.55
            },
            marketPrice: 148.9,
            marketPriceInBaseCurrency: 148.9,
            quantity: new Big('2'),
            symbol: 'BALN.SW',
            tags: [],
            valueInBaseCurrency: new Big('297.8')
          }
        ],
        totalFeesWithCurrencyEffect: new Big('1.55'),
        totalInterestWithCurrencyEffect: new Big('0'),
        totalInvestment: new Big('273.2'),
        totalInvestmentWithCurrencyEffect: new Big('273.2'),
        totalLiabilitiesWithCurrencyEffect: new Big('0')
      });

      expect(historicalDataDates).not.toContain('2021-01-01');
      expect(historicalDataDates).not.toContain('2021-12-31');

      expect(portfolioSnapshot.historicalData.at(-1)).toMatchObject(
        expect.objectContaining({
          date: '2021-12-18',
          netPerformance: 23.05,
          netPerformanceInPercentage: 0.08437042459736457,
          netPerformanceInPercentageWithCurrencyEffect: 0.08437042459736457,
          netPerformanceWithCurrencyEffect: 23.05,
          totalInvestment: 273.2,
          totalInvestmentValueWithCurrencyEffect: 273.2
        })
      );

      expect(investments).toEqual([
        { date: '2021-11-30', investment: new Big('273.2') }
      ]);

      expect(investmentsByMonth).toEqual([
        { date: '2021-11-01', investment: 273.2 },
        { date: '2021-12-01', investment: 0 }
      ]);

      expect(investmentsByYear).toEqual([
        { date: '2021-01-01', investment: 273.2 }
      ]);
    });

    it('with BALN.SW buy (with unit price lower than closing price)', async () => {
      const snapshotOnBuyDate = await getHistoricalDataItem({
        calculatedOn: '2021-12-18',
        date: '2021-11-30',
        fileName: 'baln-buy-with-unit-price-lower-than-closing-price.json'
      });

      // Closing price on 2021-11-30: 136.6
      expect(snapshotOnBuyDate?.netPerformanceWithCurrencyEffect).toEqual(1.65); // 2 * (136.6 - 135.0) - 1.55 = 1.65
    });

    it('with BALN.SW buy (with unit price lower than closing price), calculated on buy date', async () => {
      const snapshotOnBuyDate = await getHistoricalDataItem({
        calculatedOn: '2021-11-30',
        date: '2021-11-30',
        fileName: 'baln-buy-with-unit-price-lower-than-closing-price.json'
      });

      // Closing price on 2021-11-30: 136.6
      expect(snapshotOnBuyDate?.netPerformanceWithCurrencyEffect).toEqual(1.65); // 2 * (136.6 - 135.0) - 1.55 = 1.65
    });

    it('with BALN.SW buy (on a date without historical market data)', async () => {
      const snapshotOnDateWithoutMarketData = await getHistoricalDataItem({
        calculatedOn: '2021-12-18',
        date: '2021-12-05',
        fileName: 'baln-buy.json'
      });

      // No historical market data on 2021-12-05: carry forward the closing
      // price of 2021-11-30, which is the date of the activity
      expect(snapshotOnDateWithoutMarketData?.value).toEqual(273.2); // 2 * 136.6
      expect(
        snapshotOnDateWithoutMarketData?.netPerformanceWithCurrencyEffect
      ).toEqual(-1.55); // 2 * (136.6 - 136.6) - 1.55
    });
  });
});

async function getHistoricalDataItem({
  calculatedOn,
  date,
  fileName
}: {
  calculatedOn: string;
  date: string;
  fileName: string;
}) {
  const { portfolioSnapshot } = await calculatePortfolio({
    calculationType: PerformanceCalculationType.ROAI,
    date: calculatedOn,
    portfolio: fileName
  });

  return portfolioSnapshot.historicalData.find((item) => {
    return item.date === date;
  });
}
