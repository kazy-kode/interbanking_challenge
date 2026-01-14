import { registerAs } from '@nestjs/config';

export const APP_CONFIG = 'app';

export interface AppConfig {
    port: number;
    nodeEnv: string;
}

export enum Environments {
    DEVELOPMENT = 'development',
    LOCAL = 'local',
}

export default registerAs(APP_CONFIG, (): AppConfig => ({
    port: parseInt(process.env.PORT!),
    nodeEnv: process.env.NODE_ENV!,
}));
