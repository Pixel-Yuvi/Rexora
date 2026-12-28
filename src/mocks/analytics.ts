import type { AnalyticsOverview } from '@/types/analytics';

export const INITIAL_ANALYTICS: AnalyticsOverview = {
  totalReach: {
    label: 'Total Net Reach',
    value: '1,428,500',
    changePercent: 18.4,
    isPositive: true,
    history: [980000, 1050000, 1120000, 1240000, 1310000, 1380000, 1428500],
  },
  totalEngagement: {
    label: 'Total Engagements',
    value: '84,320',
    changePercent: 12.8,
    isPositive: true,
    history: [56000, 61000, 68000, 72000, 78000, 81000, 84320],
  },
  postsPublished: {
    label: 'Posts Published',
    value: 48,
    changePercent: 8.5,
    isPositive: true,
    history: [32, 35, 38, 41, 44, 46, 48],
  },
  averageEngagementRate: {
    label: 'Avg Engagement Rate',
    value: '4.92%',
    changePercent: 2.1,
    isPositive: true,
    history: [4.2, 4.3, 4.5, 4.6, 4.8, 4.9, 4.92],
  },
  platformBreakdown: [
    {
      platform: 'youtube',
      followers: 142800,
      reach: 785000,
      engagementRate: 5.4,
      postsPublished: 16,
    },
    {
      platform: 'instagram',
      followers: 84350,
      reach: 462000,
      engagementRate: 6.2,
      postsPublished: 24,
    },
    {
      platform: 'facebook',
      followers: 39520,
      reach: 181500,
      engagementRate: 2.8,
      postsPublished: 8,
    },
  ],
  growthHistory: [
    { date: 'Nov 04', youtube: 84200, instagram: 51400, facebook: 19200 },
    { date: 'Nov 05', youtube: 109400, instagram: 64800, facebook: 23800 },
    { date: 'Nov 06', youtube: 96800, instagram: 71200, facebook: 26400 },
    { date: 'Nov 07', youtube: 124600, instagram: 62100, facebook: 21900 },
    { date: 'Nov 08', youtube: 118900, instagram: 79400, facebook: 29500 },
    { date: 'Nov 09', youtube: 131200, instagram: 68600, facebook: 27400 },
    { date: 'Nov 10', youtube: 119900, instagram: 64500, facebook: 33300 },
  ],
};

export const DEMOGRAPHIC_DATA = {
  ageGroups: [
    { group: '18–24', percentage: 28 },
    { group: '25–34', percentage: 46 },
    { group: '35–44', percentage: 16 },
    { group: '45–54', percentage: 7 },
    { group: '55+', percentage: 3 },
  ],
  topCountries: [
    { country: 'India', flag: '🇮🇳', percentage: 38 },
    { country: 'United States', flag: '🇺🇸', percentage: 32 },
    { country: 'United Kingdom', flag: '🇬🇧', percentage: 14 },
    { country: 'Germany', flag: '🇩🇪', percentage: 9 },
    { country: 'Canada', flag: '🇨🇦', percentage: 7 },
  ],
  genderSplit: [
    { gender: 'Male', percentage: 58 },
    { gender: 'Female', percentage: 39 },
    { gender: 'Other / Non-binary', percentage: 3 },
  ],
};
