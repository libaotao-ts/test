import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { CloudFrontClient, CreateInvalidationCommand, waitUntilInvalidationCompleted } from '@aws-sdk/client-cloudfront';
import { Upload } from '@aws-sdk/lib-storage';
import fs from 'fs'
import path from 'path'
import { createGzip } from 'zlib'
import readline from 'readline'
import { fileURLToPath } from 'url'
import chalk from 'chalk';
// import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { NodeHttpHandler } from "@aws-sdk/node-http-handler";
import { ProxyAgent } from "proxy-agent";

// const command = new ListObjectsV2Command({
//   Bucket: "tsaichat",
// });

// ES模块中获取__dirname
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Set the region 
const accessKeyId = 'AKIA3UR5G456GFVG3MZW'
const secretAccessKey = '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'
const region = 'us-east-1'

// Create S3 service object
const s3Client = new S3Client({
  region,
  requestHandler: new NodeHttpHandler({
    logger: console, // 输出日志到控制台
    logging: true,   // 启用详细日志
    connectionTimeout: 5000,  // 5秒连接超时
    socketTimeout: 10000,      // 10秒响应超时
    httpAgent: new ProxyAgent('http://localhost:8888') // Charles/Fiddler 代理,
  }),
  credentials: { accessKeyId, secretAccessKey },
  maxAttempts: 5,  // 最大重试次数
  retryMode: 'adaptive'  // 自适应重试模式
})

// Create CloudFront service object
const cloudFrontClient = new CloudFrontClient({
  region,
  credentials: { accessKeyId, secretAccessKey }
})

// const response = await s3Client.send(command);
// console.log(response.Contents);

const rootPath = `./dist/`
const bucketName = 'tsaichat'
let bucketFolder = 'web'

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

rl.question(chalk.red("Are you sure to deploy 'dist' the code? Please input 'Yes' (case sensitive).\n"), (confirm) => {
  rl.close()
  if (confirm.trim() === 'Yes') {
    if (!fs.existsSync(rootPath) || !fs.statSync(rootPath).isDirectory() || !fs.readdirSync(rootPath).length) {
      console.error(`The path ${rootPath} does not exist or is empty.`);
      return;
    }
    doUpload(rootPath)
  }
})

function doUpload(folder) {
  console.log(`Uploading...`)
  forEachFile(rootPath).then(() => {
    invalidateCf()
  }).catch(e => {
    console.log(e)
  })
}

const forEachFile = async (dirPath) => {
  const dirList = fs.readdirSync(dirPath)
  await Promise.all(dirList.map(async (item) => {
    const currPath = dirPath + item
    if (!fs.statSync(currPath).isDirectory() && item.indexOf('DS_Store') === -1) {
      await uploadFile(currPath)
    } else if (item.indexOf('DS_Store') === -1) {
      await forEachFile(currPath + '/')
    }
  }))
}

const uploadFile = async (localPath) => {
  let relativePath = localPath.replace(rootPath, '')
  let uploadPath = `${bucketFolder}`

  if (relativePath.indexOf('/') !== -1) {
    let arr = relativePath.split('/')
    relativePath = relativePath.replace('/' + arr[arr.length - 1], '')
    uploadPath += '/' + relativePath
  }

  // 获取文件内容类型
  let contentType
  switch (path.extname(localPath)) {
    case '.html':
      contentType = 'text/html'
      break
    case '.js':
      contentType = 'application/javascript'
      break
    case '.css':
      contentType = 'text/css'
      break
    case '.png':
      contentType = 'image/png'
      break
    case '.jpg':
    case '.jpeg':
      contentType = 'image/jpg'
      break
    case '.svg':
      contentType = 'image/svg+xml'
      break
    case '.ico':
      contentType = 'image/x-icon'
      break
    default:
      contentType = 'application/octet-stream'
      break
  }

  const fileStream = fs.createReadStream(localPath)
  const fileName = path.basename(localPath)
  const key = uploadPath ? `${uploadPath}/${fileName}` : fileName

  // 使用Upload类来分块上传大文件
  try {
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: bucketName,
        Key: key,
        Body: fileStream,
        ContentType: contentType
      }
    })

    upload.on('httpUploadProgress', (progress) => {
      // 可选：显示上传进度
      console.log(`Progress: ${progress.loaded}/${progress.total}`);
    })

    await upload.done()
    console.log("Upload Success:", `https://${bucketName}.s3.amazonaws.com/${key}`)
  } catch (err) {
    console.log("Error uploading file:", err)
  }
}

async function invalidateCf() {
  const distributionId = 'E3VR77OA9M6W0K'
  const params = {
    DistributionId: distributionId,
    InvalidationBatch: {
      CallerReference: `${Date.now()}`,
      Paths: {
        Quantity: 5,
        Items: ["/*", "/js/*", "/css/*", "/fonts/*", "/img/*"]
      }
    }
  }

  try {
    console.log('Invalidating CloudFront cache...')
    const command = new CreateInvalidationCommand(params)
    const response = await cloudFrontClient.send(command)

    console.log(`Invalidation ID: ${response.Invalidation.Id}, waiting for completion...`)

    // 等待失效操作完成
    await waitUntilInvalidationCompleted(
      { client: cloudFrontClient, maxWaitTime: 600 },
      { DistributionId: distributionId, Id: response.Invalidation.Id }
    )
    console.log('CloudFront invalidation completed successfully.')
  } catch (err) {
    console.error('Error invalidating CloudFront:', err)
  }
}