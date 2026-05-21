儿童节趣味问答 Netlify 修正版

这个版本修复了 Netlify Blobs 报错：
The environment has not been configured to use Netlify Blobs...

修复方式：在每个 Netlify Function 中加入 connectLambda(event)，让 Blobs 在 Lambda 兼容模式下正确连接 Netlify 环境。

部署方式：
1. 解压本压缩包。
2. 把里面的全部文件上传到 GitHub 仓库根目录。
3. Netlify 连接 GitHub 仓库部署。
4. Build command：npm install
5. Publish directory：.
6. Functions directory：netlify/functions

访问：
答题页：https://你的站点.netlify.app/
后台页：https://你的站点.netlify.app/#admin
统计接口：https://你的站点.netlify.app/.netlify/functions/stats

后台清空数据默认口令：0610
