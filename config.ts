module.exports = {
  webpack: (config) => {
    config.module.rules = config.module.rules.filter(
      (rule) => !(rule.test && rule.test.toString().includes("css"))
    );

    config.module.rules.push({
      test: /\.css$/i,
      use: [
        "style-loader",
        {
          loader: "css-loader",
          options: {
            esModule: false,
            modules: {
              auto: true,
            },
          },
        },
      ],
    });

    return config;
  },
};
