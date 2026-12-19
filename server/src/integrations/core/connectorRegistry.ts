import { ISocialConnector, SocialPlatform } from './providerInterface.js';
import { youtubeConnector } from '../youtube/youtubeConnector.js';
import { instagramConnector } from '../instagram/instagramConnector.js';
import { facebookConnector } from '../facebook/facebookConnector.js';
import { tiktokConnector } from '../tiktok/tiktokConnector.js';
import { xConnector } from '../x/xConnector.js';
import { linkedinConnector } from '../linkedin/linkedinConnector.js';
import { twitchConnector } from '../twitch/twitchConnector.js';
import { SocialIntegrationError } from './integrationErrors.js';

export class ConnectorRegistry {
  private connectors: Map<SocialPlatform, ISocialConnector> = new Map();

  constructor() {
    this.register(youtubeConnector);
    this.register(instagramConnector);
    this.register(facebookConnector);
    this.register(tiktokConnector);
    this.register(xConnector);
    this.register(linkedinConnector);
    this.register(twitchConnector);
  }

  public register(connector: ISocialConnector): void {
    this.connectors.set(connector.platform, connector);
  }

  public get(platform: SocialPlatform): ISocialConnector {
    const connector = this.connectors.get(platform);
    if (!connector) {
      throw new SocialIntegrationError({
        message: `No connector registered for platform: ${platform}`,
        code: 'PLATFORM_UNAVAILABLE',
        platform,
        statusCode: 400,
      });
    }
    return connector;
  }

  public getAll(): ISocialConnector[] {
    return Array.from(this.connectors.values());
  }
}

export const connectorRegistry = new ConnectorRegistry();
