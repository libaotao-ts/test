import fs from 'fs'
import path from 'path'

const DEFAULT_CONFIG_PATH = '/Users/ts/Desktop/Project/03AIChatWeb/AIChat/src/config/data.ts'
const DEFAULT_OUTPUT_DIR = '/Users/ts/Desktop/Project/02AIChatMobile/AIChat_Web/src/config'

/**
 * 复制文件到指定目录
 * @param {string} sourcePath - 源文件路径
 * @param {string} outputDir - 目标目录路径
 */
function copyFileToDirectory(sourcePath, outputDir) {
  try {
    // 检查源文件是否存在
    if (!fs.existsSync(sourcePath)) {
      console.error(`错误: 源文件不存在: ${sourcePath}`)
      process.exit(1)
    }

    // 检查源文件是否为文件（而不是目录）
    const sourceStats = fs.statSync(sourcePath)
    if (!sourceStats.isFile()) {
      console.error(`错误: ${sourcePath} 不是一个文件`)
      process.exit(1)
    }

    // 确保目标目录存在，如果不存在则创建
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
      console.log(`创建目录: ${outputDir}`)
    }

    // 检查目标路径是否为目录
    const outputStats = fs.statSync(outputDir)
    if (!outputStats.isDirectory()) {
      console.error(`错误: ${outputDir} 不是一个目录`)
      process.exit(1)
    }

    // 获取源文件名
    const fileName = path.basename(sourcePath)
    const destinationPath = path.join(outputDir, fileName)

    // 复制文件
    fs.copyFileSync(sourcePath, destinationPath)

    console.log(`文件复制成功:`)
    console.log(`  源文件: ${sourcePath}`)
    console.log(`  目标文件: ${destinationPath}`)

  } catch (error) {
    console.error(`复制文件时发生错误: ${error.message}`)
    process.exit(1)
  }
}

/**
 * 解析命令行参数
 */
function parseArguments() {
  const args = process.argv.slice(2)
  let sourcePath = DEFAULT_CONFIG_PATH
  let outputDir = DEFAULT_OUTPUT_DIR

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]

    if (arg === '-f' || arg === '--file') {
      if (i + 1 < args.length) {
        sourcePath = args[i + 1]
        i++ // 跳过下一个参数，因为它是文件路径
      } else {
        console.error('错误: -f 参数需要指定文件路径')
        process.exit(1)
      }
    } else if (arg === '-o' || arg === '--output') {
      if (i + 1 < args.length) {
        outputDir = args[i + 1]
        i++ // 跳过下一个参数，因为它是输出目录
      } else {
        console.error('错误: -o 参数需要指定输出目录')
        process.exit(1)
      }
    } else if (arg === '-h' || arg === '--help') {
      showHelp()
      process.exit(0)
    }
  }

  return { sourcePath, outputDir }
}

/**
 * 显示帮助信息
 */
function showHelp() {
  console.log(`
文件复制工具

用法:
  node config_copy.js -f <源文件路径> -o <输出目录>

参数:
  -f, --file      指定要复制的源文件路径
  -o, --output    指定输出目录路径
  -h, --help      显示此帮助信息

示例:
  node config_copy.js -f ./src/config.json -o ./dist/
  node config_copy.js --file config.txt --output /Users/username/backup/
  `)
}

/**
 * 主函数
 */
function main() {
  const { sourcePath, outputDir } = parseArguments()

  // 检查必需的参数
  if (!sourcePath) {
    console.error('错误: 请使用 -f 参数指定源文件路径')
    console.log('使用 --help 查看帮助信息')
    process.exit(1)
  }

  if (!outputDir) {
    console.error('错误: 请使用 -o 参数指定输出目录')
    console.log('使用 --help 查看帮助信息')
    process.exit(1)
  }

  // 转换为绝对路径
  const absoluteSourcePath = path.resolve(sourcePath)
  const absoluteOutputDir = path.resolve(outputDir)

  console.log(`开始复制文件...`)
  copyFileToDirectory(absoluteSourcePath, absoluteOutputDir)
}

// 如果这个文件被直接运行，则执行main函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}

// 导出函数以供其他模块使用
export {
  copyFileToDirectory,
  parseArguments,
  showHelp
}
