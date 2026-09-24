const path = require('path');
const { defineConfig } = require('@vue/cli-service');
const CopyWebpackPlugin = require('copy-webpack-plugin');
// import { fileURLToPath } from "url";
const webpack = require('webpack');

module.exports = defineConfig({
  transpileDependencies: ['vuetify', 'swiper'],
  lintOnSave: false,
  publicPath: '/',
  devServer: {
    historyApiFallback: true,
  },
  // 注意：此处刻意不配置 css.extract。
  // vue-cli 默认行为是「生产构建提取 CSS 为独立文件，开发构建不提取（保留 HMR）」。
  // 若显式设成 extract: false，所有样式会被内联进 JS，浏览器必须等 JS 下载并执行完
  // 才能拿到样式，首屏会一直白屏，严重影响 FCP / LCP。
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
        "@": path.resolve(__dirname, 'src'),
        "@img": path.resolve(__dirname, 'src/assets/img'),
        "@assets": path.resolve(__dirname, 'src/assets'),
        "@utils": path.resolve(__dirname, 'src/utils'),
        "@components": path.resolve(__dirname, 'src/components'),
        "@views": path.resolve(__dirname, 'src/views'),
        "@config": path.resolve(__dirname, 'src/config'),
        "@store": path.resolve(__dirname, 'src/store'),
        "@router": path.resolve(__dirname, 'src/router'),
        "@styles": path.resolve(__dirname, 'src/styles'),
        "@types": path.resolve(__dirname, 'src/types'),
        "@shared": path.resolve(__dirname, 'src/shared'),
      },
    },
  },
  chainWebpack: (config) => {
    config.devtool(process.env.NODE_ENV === 'production' ? false : 'source-map')

    // 禁用console
    if (process.env.NODE_ENV === 'production') {
      config.optimization.minimizer('terser').tap(args => {
        const compress = args[0].terserOptions.compress || {}
        compress.drop_console = true
        compress.drop_debugger = true
        args[0].terserOptions.compress = compress
        return args
      })
    }

    // TypeScript 支持
    config.module
      .rule('ts')
      .test(/\.ts$/)
      .use('ts-loader')
      .loader('ts-loader')
      .options({
        appendTsSuffixTo: [/\.vue$/],
        transpileOnly: true,
      })
      .end()

    // Vue文件中的TypeScript支持
    config.module
      .rule('vue')
      .use('vue-loader')
      .tap(options => {
        options.compilerOptions = {
          ...options.compilerOptions,
          isCustomElement: tag => tag.startsWith('ion-')
        }
        return options
      })

    // svg支持 - 排除icons目录的svg文件不被默认处理
    config.module
      .rule('svg')
      .exclude.add(path.resolve(__dirname, 'src/assets/icons'))
      .end()

    // 专门处理icons目录下的svg文件
    config.module
      .rule('icons')
      .test(/\.svg$/)
      .include.add(path.resolve(__dirname, 'src/assets/icons'))
      .end()
      .use('svg-sprite-loader')
      .loader('svg-sprite-loader')
      .options({
        symbolId: 'icon-[name]',
        extract: false
      })
      .end()
      .use('svgo-loader')
      .loader('svgo-loader')
      .options({
        plugins: [
          {
            name: 'removeAttrs',
            params: {
              attrs: '(fill|stroke)'
            }
          }
        ]
      })
      .end()
  },
});
