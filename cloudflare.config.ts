import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'social-app-fork',
		entrypoint: './worker/index.ts',
		compatibilityDate: '2026-05-19',
		compatibilityFlags: ['global_fetch_strictly_public'],
		observability: {
			enabled: true,
			logs: {
				enabled: true,
				headSamplingRate: 1,
				invocationLogs: false,
			},
			issues: {
				enabled: true,
			},
		},
		assets: {
			notFoundHandling: 'single-page-application',
			runWorkerFirst: ['/*', '!/assets/*', '!/*.png', '!/*.webmanifest', '!/sw.js'],
		},
		env: {
			AI: bindings.ai({ dev: { remote: true } }),
			AI_LIMITER: bindings.rateLimit({
				namespace: '1001',
				simple: { limit: 20, period: 60 },
			}),
			ASSETS: bindings.assets(),
			OAUTH_PRIVATE_KEY: bindings.secret(),
		},
	},
});
