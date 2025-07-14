const path = require('path');
const { defineConfig } = require('@vue/cli-service');
const CopyWebpackPlugin = require('copy-webpack-plugin');
// import { fileURLToPath } from "url";
const webpack = require('webpack');

module.exports = defineConfig({
  transpileDependencies: ['vuetify', 'swiper'],
  lintOnSave: false,
  publicPath: "./",
  css: {
    extract: false,
  },
  productionSourceMap: false,
  configureWebpack: {
    plugins: [
      new CopyWebpackPlugin({
        patterns: [
          {
            from: path.resolve(__dirname, 'src/assets/css'),
            to: path.resolve(__dirname, 'dist/css'),
          },
        ],
      }),

      new webpack.DefinePlugin({
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(false), // 定义该标志
      }),
    ],

    resolve: {
      alias: {
        // "@": fileURLToPath(new URL("./src", import.meta.url)),
        // "@img": fileURLToPath(new URL("./src/assets/img", import.meta.url)),
        // "@utils": fileURLToPath(new URL("./src/utils", import.meta.url)),
      },
    },
  },
  chainWebpack: (config) => {
    config.devtool('source-map')
    config.module
      .rule('ts')
      .test(/\.ts$/)
      .use('ts-loader')
      .loader('ts-loader')
      .end()
  },
});
