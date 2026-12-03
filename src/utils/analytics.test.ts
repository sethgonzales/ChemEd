import { GA_ID, analyticsOn, analyticsScript } from './analytics';

describe('analytics', () => {
  it('counts visits only on the built site, not while developing or testing', () => {
    expect(analyticsOn('production')).toBe(true);
    expect(analyticsOn('development')).toBe(false);
    expect(analyticsOn('test')).toBe(false);
  });

  it('sets up gtag for ChemEd’s stream with the ad features off', () => {
    const script = analyticsScript();
    expect(script).toContain(`gtag('config', '${GA_ID}'`);
    expect(script).toContain('allow_google_signals: false');
    expect(script).toContain('allow_ad_personalization_signals: false');
  });
});
