module.exports = {
	plugins: {
		'postcss-nesting': {},
		autoprefixer: { grid: 'autoplace' },
		cssnano: {
			preset: [
				'default',
				{ minifyFontValues: { removeQuotes: false } },
			],
		},
	},
};
