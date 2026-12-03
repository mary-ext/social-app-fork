import { vars } from '#/styles/contract.css';
import { withAlpha } from '#/styles/functions';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { space } from '#/styles/tokens.css';

export const outer = recipe(
	{
		base: {
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'column',
			paddingRight: space.sm,
			paddingLeft: space.sm,
		},
		defaultVariants: {
			isDesktop: false,
		},
		variants: {
			isDesktop: {
				true: {
					borderTopWidth: 1,
					borderTopStyle: 'solid',
					borderTopColor: vars.border.subtle,
					backgroundColor: vars.bg.base,
					paddingTop: space.xs,
					paddingBottom: space.xs,
				},
				false: {
					backgroundImage: `linear-gradient(to bottom, transparent, ${withAlpha(vars.bg.base, '80%')} 80%, ${vars.bg.base})`,
					paddingBottom: `calc(${space.sm}px + env(safe-area-inset-bottom, 0px))`,
				},
			},
		},
	},
	{ debugId: 'outer' },
);

export const button = recipe(
	{
		base: {
			display: 'flex',
			flexDirection: 'row',
			gap: space.sm,
			alignItems: 'center',
			transition: 'background-color 0.15s ease',
			border: 'none',
			borderRadius: 9999,
			padding: space.sm,
			width: '100%',
			cursor: 'pointer',
		},
		defaultVariants: {
			isDesktop: false,
		},
		variants: {
			isDesktop: {
				true: {
					backgroundColor: 'transparent',
					selectors: {
						[hover()]: {
							backgroundColor: vars.bg.subtle,
						},
						'&:focus-visible': {
							outline: `2px solid ${vars.border.focus}`,
							outlineOffset: -2,
							backgroundColor: vars.bg.subtle,
						},
					},
				},
				false: {
					backgroundColor: vars.bg.subtle,
					selectors: {
						'&:focus-visible': {
							outline: `2px solid ${vars.border.focus}`,
							outlineOffset: -2,
						},
					},
				},
			},
		},
	},
	{ debugId: 'button' },
);
