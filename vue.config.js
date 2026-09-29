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
    // 支付联调需经 cloudflared https 隧道访问（whop 拒绝 http 回跳），仅本地开发放开 Host 校验。
    allowedHosts: 'all',
    client: {
      overlay: {
        // 与 @vue/cli-service 的默认值保持一致：编译错误照弹，编译警告不弹。
        errors: true,
        warnings: false,
        // 每次刷新都全屏弹出的那条「离线警告」是 Firebase 的 installations/app-offline：
        // 离线且本浏览器还没有 FID 时，@firebase/installations 会 Promise.reject() 一个错误，
        // 但它的 .catch 要等 IndexedDB 的若干宏任务跑完才挂上，浏览器早已先报了一次
        // unhandledRejection —— dev server 的运行时错误遮罩监听的正是这个事件。
        // 这里只把这一条已知噪音过滤掉，其它未捕获错误/未处理拒绝照常弹。
        // 注意：该函数会被 toString() 后注入浏览器端用 new Function 还原执行，
        // 必须自包含，不能引用本文件作用域里的任何变量。
        runtimeErrors: (error) => {
          const message = String((error && error.message) || error || '')
          return !/installations\/app-offline|Application offline/.test(message)
        },
      },
    },
  },
  css: {
    // 生产构建提取独立 CSS：原先（extract:false）CSS 全部被塞进 app.js（element-plus/bootstrap/app.css 约 840KB），
    // 首屏必须下载并执行完 JS 才能得到样式；提取后样式与 JS 并行下载，也不再拖慢 JS 解析。
    // 开发环境保持默认的 style-loader，避免影响 CSS HMR。
    extract: process.env.NODE_ENV === 'production',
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

    // 项目手动接入了 ts-loader；同时补齐模块解析扩展，支持无后缀导入 TS 文件。
    config.resolve.extensions.add('.ts')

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
