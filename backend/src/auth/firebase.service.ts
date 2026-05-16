import { Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { hasValidCredentials } from '../common/utils/optional-service.util';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private app?: admin.app.App;
  private readonly logger = new Logger(FirebaseService.name);

  constructor(private config: ConfigService) {}

  onModuleInit() {
    const projectId = this.config.get<string>('firebase.projectId');
    const privateKey = this.config.get<string>('firebase.privateKey')?.replace(/\\n/g, '\n');
    const clientEmail = this.config.get<string>('firebase.clientEmail');

    if (!hasValidCredentials([projectId, privateKey, clientEmail])) {
      this.logger.warn('Firebase disabled: missing credentials');
      return;
    }

    if (!admin.apps.length) {
      try {
        this.app = admin.initializeApp({
          credential: admin.credential.cert({ projectId, privateKey, clientEmail }),
        });
      } catch (error) {
        this.logger.warn('Firebase disabled: missing credentials');
      }
    } else {
      this.app = admin.apps[0]!;
    }
  }

  private assertEnabled() {
    if (!this.app) {
      throw new UnauthorizedException('Firebase authentication is disabled');
    }
  }

  async verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
    try {
      this.assertEnabled();
      return await admin.auth().verifyIdToken(idToken);
    } catch (error) {
      throw new UnauthorizedException('Invalid Firebase token');
    }
  }

  async getUser(uid: string): Promise<admin.auth.UserRecord> {
    this.assertEnabled();
    return admin.auth().getUser(uid);
  }

  async deleteUser(uid: string): Promise<void> {
    this.assertEnabled();
    await admin.auth().deleteUser(uid);
  }

  async sendPushNotification(token: string, title: string, body: string, data?: Record<string, string>) {
    this.assertEnabled();
    return admin.messaging().send({
      token,
      notification: { title, body },
      data,
      android: { notification: { sound: 'default', channelId: 'skt_orders' } },
      apns: { payload: { aps: { sound: 'default' } } },
    });
  }
}
