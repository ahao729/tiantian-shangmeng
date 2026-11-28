// 本地 S3 兼容服务（仅用于验证 S3 存储驱动）
import S3rver from "s3rver";
import fs from "node:fs";

const dir = "/tmp/s3data";
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const server = new S3rver({
  port: 9000,
  address: "127.0.0.1",
  silent: true,
  directory: dir,
  configureBuckets: [{ name: "tiantian" }],
  accessKeyId: "test",
  secretAccessKey: "test",
});

await server.run();
console.log("s3rver ready on http://127.0.0.1:9000 bucket=tiantian");
